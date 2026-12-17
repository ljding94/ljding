#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["mapbox-vector-tile==2.2.0", "shapely==2.2.0"]
# ///
"""Compile only the journey's fixed geographic areas from OpenFreeMap vector tiles.

Run: uv run work/build-atlas.py
Network is used only by this build script, never by the shipped map. Tile cache is
outside the repository. Downloads stay below the provider's 50 MB / 3,000 tile
allowance, use a descriptive User-Agent, and at most four simultaneous requests.
"""
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import gzip
import hashlib
import json
import math
from pathlib import Path
import threading
import urllib.request

import mapbox_vector_tile
from shapely.geometry import box, mapping, shape, LineString, MultiLineString, MultiPolygon, Polygon
from shapely import set_precision
from shapely.ops import transform, unary_union, linemerge

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'atlas'
CACHE = Path('/tmp/ljding-atlas-tile-cache')
UA = 'LijieDingHomepageAtlasBuild/1.0 (+https://ljding.com; fixed-journey geographic excerpt)'
TILEJSON = 'https://tiles.openfreemap.org/planet'
MAX_BYTES = 50_000_000
LOCK = threading.Lock()
DOWNLOAD_BYTES = 0
REQUESTS = 0

# z12 gives each city a coherent surrounding street/water network; z14 adds real
# campus/building detail only at places where the story camera actually descends.
REGIONS = [
 {'id':'china-context','stops':['high','cpho','high-return','ustc','cupt','ustc-after-cupt','harvard','ustc-after-harvard','kaust','ustc-research'],'bounds':[85,-5,145,60], 'context':5,'details':[], 'minzoom':3,'lod':'context','priority':-10,'land':True,'tolerance':.015,'polygonArea':.001,'holeArea':.001,'minLineLength':.01,'precision':.001},
 {'id':'hefei-context','stops':['hefei','elementary','middle','high','high-return','ustc','ustc-after-cupt','ustc-after-harvard','ustc-research'],'bounds':[113,29.5,123,35.2], 'context':8,'details':[], 'minzoom':7,'lod':'context','priority':0,'land':True,'roadClasses':['none'],'tolerance':.006,'polygonArea':.0003,'holeArea':.0003,'minLineLength':.003,'precision':.0005},
 {'id':'hefei-metro','stops':['hefei','elementary','middle','high','high-return','ustc','ustc-after-cupt','ustc-after-harvard','ustc-research'],'bounds':[116.8,31.5,118,32.4], 'context':11,'details':[], 'minzoom':9.5,'lod':'context','priority':10,'land':True,'roadClasses':['motorway','trunk','primary','secondary'],'tolerance':.0003,'polygonArea':.0000005,'holeArea':.0000005,'precision':.00005},
 {'id':'hefei','stops':['hefei','elementary','middle','high','high-return','ustc','ustc-after-cupt','ustc-after-harvard','ustc-research'],'bounds':[117.12,31.765,117.385,31.93], 'context':12,
  'details':[(117.3082,31.8738),(117.2880,31.8649),(117.2018,31.8111),(117.2642,31.8391)], 'radius':(.012,.009), 'minzoom':12,'lod':'detail','priority':20},
 {'id':'jilin','stops':['cpho'],'bounds':[125.8,43.2,127.6,44.6], 'context':10,'details':[], 'minzoom':8,'lod':'context','priority':10,'land':True,'roadClasses':['motorway','trunk','primary','secondary','tertiary'],'tolerance':.0003,'polygonArea':.0000005,'holeArea':.0000005,'precision':.00005},
 {'id':'harvard','stops':['harvard'],'bounds':[-71.23,42.29,-71.01,42.46], 'context':12,
  'details':[(-71.1167,42.3744)],'radius':(.012,.009),'minzoom':12,'lod':'detail','priority':20},
 {'id':'kaust','stops':['kaust'],'bounds':[38.95,22.15,39.35,22.5], 'context':11,
  'details':[(39.11047,22.312602)],'radius':(.015,.011),'minzoom':11.5,'lod':'detail','priority':20},
 {'id':'red-sea-context','stops':['kaust','ustc-research'],'bounds':[20,-5,65,45], 'context':5,'details':[], 'minzoom':3,'lod':'context','priority':-10,'land':True,'tolerance':.015,'polygonArea':.001,'holeArea':.001,'minLineLength':.01,'precision':.001},
 {'id':'brown','stops':['brown'],'bounds':[-71.465,41.765,-71.315,41.90], 'context':12,
  'details':[(-71.4025,41.8268)],'radius':(.012,.009),'minzoom':12,'lod':'detail','priority':20},
 {'id':'finance','stops':['finance'],'bounds':[-74.12,40.65,-73.91,40.83], 'context':12,
  'details':[(-74.0143,40.7148)],'radius':(.012,.009),'minzoom':12,'lod':'detail','priority':20},
 {'id':'ornl','stops':['ornl','playground'],'bounds':[-84.55,35.75,-84.0,36.20], 'context':11,
  'details':[(-84.311,35.931)],'radius':(.020,.014),'minzoom':11.5,'lod':'detail','priority':20},
 {'id':'ornl-context','stops':['drive-tn','ornl','playground'],'bounds':[-85.6,35.1,-82,37], 'context':9,'details':[], 'minzoom':7.5,'lod':'context','priority':10,'land':True,'roadClasses':['motorway','trunk','primary'],'tolerance':.0015,'polygonArea':.00003,'holeArea':.00003,'minLineLength':.0005,'precision':.0001},
 {'id':'northeast','stops':['harvard','brown','drive-nyc','finance','drive-tn'],'bounds':[-77,34,-65,46], 'context':7,'details':[], 'minzoom':5,'lod':'context','priority':5,'land':True,'tolerance':.005,'polygonArea':.0002,'holeArea':.0002,'minLineLength':.002,'precision':.0005},
 {'id':'southeast','stops':['harvard','flight','brown','drive-nyc','finance','drive-tn','ornl','playground','horizon'],'bounds':[-100,0,-45,60], 'context':4,'details':[], 'minzoom':3,'lod':'context','priority':0,'land':True,'tolerance':.02,'polygonArea':.002,'holeArea':.002,'minLineLength':.01,'precision':.001},
]


def request(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA}),timeout=30).read()


def tile_xy(lng,lat,z):
    n=2**z
    return int((lng+180)/360*n), int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)


def tiles_for(bounds,z):
    west,south,east,north=bounds
    x0,y1=tile_xy(west,south,z);x1,y0=tile_xy(east,north,z)
    return {(z,x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)}


def tile_bounds(z,x,y):
    n=2**z
    lat=lambda v:math.degrees(math.atan(math.sinh(math.pi*(1-2*v/n))))
    return x/n*360-180,lat(y+1),(x+1)/n*360-180,lat(y)


def download_tile(job):
    global DOWNLOAD_BYTES,REQUESTS
    url, tile = job
    path=CACHE / (hashlib.sha256(url.encode()).hexdigest()+'.pbf')
    if path.is_file():
        data=path.read_bytes()
    else:
        data=request(url)
        with LOCK:
            DOWNLOAD_BYTES+=len(data);REQUESTS+=1
            if DOWNLOAD_BYTES>MAX_BYTES:raise RuntimeError('Provider download budget exceeded')
        path.write_bytes(data)
    return tile,data


def round_coords(coords):
    if isinstance(coords,(tuple,list)):
        if coords and isinstance(coords[0],(int,float)):
            return [round(v,5) for v in coords[:2]]
        return [round_coords(v) for v in coords]
    return coords


def props_for(layer,props,geometry_type,detail,context_only,road_classes=None):
    cls=str(props.get('class',''))
    result={'class':cls} if cls else {}
    name=props.get('name:en') or props.get('name')
    if name and layer=='park': result['name']=str(name)
    if layer=='water':kind='water'
    elif layer=='building':
        if not detail:return None
        kind='building'
    elif layer in ('park','landcover','landuse'):
        if context_only:return None
        if cls not in {'wood','forest','grass','grassland','scrub','park','garden','recreation_ground','cemetery','meadow','national_park','nature_reserve','school','college','university','village_green','allotments'} and layer!='park':return None
        kind='park'
    elif layer=='transportation':
        if geometry_type not in ('LineString','MultiLineString'):return None
        if context_only and cls not in (road_classes or {'motorway','trunk'}):return None
        if not detail and cls not in {'motorway','trunk','primary','secondary','tertiary'}:return None
        if cls in {'rail','transit','aerialway','ferry'}:return None
        kind='road'
    elif layer=='boundary':
        if context_only:return None
        if props.get('admin_level',99)>8:return None
        kind='boundary'
    else:return None
    return {'kind':kind,**result}


def compile_region(region, decoded):
    boundary=box(*region['bounds'])
    if region.get('corridor'):boundary=boundary.intersection(LineString(region['corridor']).buffer(region['corridorRadius']))
    dx,dy=region.get('radius',(.0,.0))
    detail_area=unary_union([box(x-dx,y-dy,x+dx,y+dy) for x,y in region['details']]) if region['details'] else None
    # Deduplicate overlaps in a layer before unioning. MVT buffers are first
    # clipped to their own tile boundary to avoid overlapping adjacent excerpts.
    groups=defaultdict(list)
    seen=set()
    jobs=[(t,False) for t in tiles_for(region['bounds'],region['context'])]
    detail_tiles=set()
    for x,y in region['details']:detail_tiles |= tiles_for((x-dx,y-dy,x+dx,y+dy),14)
    jobs += [(t,True) for t in detail_tiles]
    for (z,tx,ty),detail in sorted(jobs):
        tile=decoded[(z,tx,ty)]
        clip=box(*tile_bounds(z,tx,ty)).intersection(boundary)
        if detail:clip=clip.intersection(detail_area)
        if clip.is_empty:continue
        for layer,data in tile.items():
            if layer not in {'water','park','landcover','landuse','building','transportation','boundary'}:continue
            extent=data['extent'];n=2**z
            def to_wgs(x,y,z_unused=None):
                return (tx+x/extent)/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*(ty+y/extent)/n))))
            for feature in data['features']:
                props=props_for(layer,feature['properties'],feature['geometry']['type'],detail,not region['details'],region.get('roadClasses'))
                if props is None:continue
                geom=shape(feature['geometry'])
                if not geom.is_valid:geom=geom.buffer(0)
                if geom.is_empty:continue
                geom=transform(to_wgs,geom)
                # Context excludes detail footprints; this prevents double-road
                # and shoreline rendering where the high-detail areas overlap.
                if not detail and detail_area is not None and props['kind']!='boundary':
                    geom=geom.difference(detail_area)
                if not geom.is_valid:geom=geom.buffer(0)
                geom=geom.intersection(clip)
                if geom.is_empty:continue
                tol=.00002 if detail else .00015 if region['details'] else region.get('tolerance',.005)
                geom=geom.simplify(tol,preserve_topology=True)
                if geom.is_empty:continue
                if props['kind'] in {'water','park','building'} and geom.geom_type=='GeometryCollection':
                    geom=unary_union([g for g in geom.geoms if g.geom_type in {'Polygon','MultiPolygon'}])
                if props['kind'] in {'road','boundary'}:
                    # Snap sub-metre reprojection roundoff before line-merging,
                    # so genuine tile-edge endpoints reconnect exactly.
                    geom=set_precision(geom,.00001)
                    if geom.is_empty:continue
                # Group by original feature identity and properties. Union joins
                # tile-edge fragments without inventing road or building paths.
                feature_id=feature.get('id',0)
                geom_key=geom.wkb
                duplicate=(layer,json.dumps(props,sort_keys=True),geom_key)
                if duplicate in seen:continue
                seen.add(duplicate)
                key=(layer,0,json.dumps(props,sort_keys=True))
                groups[key].append(geom)
    features=[]
    for key,geoms in groups.items():
        props=json.loads(key[2])
        if props['kind'] in {'road','boundary'}:
            lines=[]
            for g in geoms:
                if g.geom_type=='LineString':lines.append(g)
                elif g.geom_type=='MultiLineString':lines.extend(g.geoms)
            geom=linemerge(MultiLineString(lines)) if lines else unary_union([])
        else:
            geom=unary_union(geoms)
        if region.get('lod')=='context':
            geom=geom.simplify(region.get('tolerance',.005),preserve_topology=True)
            if geom.geom_type in {'Polygon','MultiPolygon'}:
                polygons=[geom] if geom.geom_type=='Polygon' else list(geom.geoms)
                polygons=[Polygon(p.exterior,[ring for ring in p.interiors if Polygon(ring).area>=region.get('holeArea',0)]) for p in polygons if p.area>=region.get('polygonArea',0)]
                geom=unary_union(polygons)
            elif geom.geom_type=='MultiLineString':
                lines=[line for line in geom.geoms if line.length>=region.get('minLineLength',0)]
                geom=MultiLineString(lines)
            geom=set_precision(geom,region.get('precision',.00001))
        if geom.is_empty:continue
        # A GeometryCollection may mix source dimensions after clipping. Retain
        # the original meaningful parts rather than serializing empty slivers.
        parts=list(geom.geoms) if geom.geom_type=='GeometryCollection' else [geom]
        props=json.loads(key[2])
        for part in parts:
            if part.is_empty:continue
            if not part.is_valid:part=part.buffer(0)
            part=set_precision(part,.00001)
            if part.is_empty:continue
            if props['kind'] in {'water','park','building'} and part.geom_type not in {'Polygon','MultiPolygon'}:continue
            if props['kind'] in {'road','boundary'} and part.geom_type not in {'LineString','MultiLineString'}:continue
            geometry=mapping(part);geometry['coordinates']=round_coords(geometry['coordinates'])
            features.append({'type':'Feature','properties':props,'geometry':geometry})
    if region['details'] or region.get('land'):
        waters=[shape(f['geometry']).buffer(0) for f in features if f['properties']['kind']=='water']
        # Land is the clipped complement of actual OSM ocean/river/lake water;
        # this restores city-scale coastlines absent from the coarse world map.
        land=boundary.difference(unary_union(waters)) if waters else boundary
        land=set_precision(land,region.get('precision',.00001))
        if not land.is_empty:
            geometry=mapping(land);geometry['coordinates']=round_coords(geometry['coordinates'])
            features.append({'type':'Feature','properties':{'kind':'land','class':'land'},'geometry':geometry})
    features.sort(key=lambda f:({'land':-1,'water':0,'park':1,'boundary':2,'road':3,'building':4}[f['properties']['kind']],f['properties'].get('class','')))
    content=json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False,separators=(',',':')).encode()
    (OUT/f"{region['id']}.geojson").write_bytes(content)
    print(region['id'],len(features),'features',len(content),'bytes',len(gzip.compress(content)),'gzip',dict(Counter(f['properties']['kind'] for f in features)),flush=True)
    return {'id':region['id'],'url':f"./atlas/{region['id']}.geojson",'stops':region['stops'],'bounds':region['bounds'],'minzoom':region['minzoom'],'featureCount':len(features),'bytes':len(content),'gzipBytes':len(gzip.compress(content)),**{k:region[k] for k in ('lod','priority','maxzoom','coverage') if k in region}}


def main():
    OUT.mkdir(exist_ok=True);CACHE.mkdir(exist_ok=True)
    tj=json.loads(request(TILEJSON));template=tj['tiles'][0]
    all_tiles=set()
    for r in REGIONS:
        all_tiles|=tiles_for(r['bounds'],r['context'])
        dx,dy=r.get('radius',(0,0))
        for x,y in r['details']:all_tiles|=tiles_for((x-dx,y-dy,x+dx,y+dy),14)
    assert len(all_tiles)<3000
    print('Fetching',len(all_tiles),'fixed-region tiles from',template,flush=True)
    decoded={}
    source_bytes=0
    with ThreadPoolExecutor(max_workers=4) as executor:
        for tile,data in executor.map(download_tile,[(template.format(z=z,x=x,y=y),(z,x,y)) for z,x,y in sorted(all_tiles)]):
            source_bytes+=len(data)
            decoded[tile]=mapbox_vector_tile.decode(data,default_options={'y_coord_down':True})
    regions=[compile_region(r,decoded) for r in REGIONS]
    manifest={'version':1,'generatedAt':datetime.now(timezone.utc).isoformat(),'attribution':{'text':'© OpenStreetMap contributors · OpenMapTiles · OpenFreeMap','url':'https://www.openstreetmap.org/copyright'},'regions':regions,'sources':[{'provider':'OpenFreeMap','url':'https://openfreemap.org/','tileJSON':TILEJSON,'tileSnapshot':template,'schema':'OpenMapTiles','license':'Open Database License (ODbL) 1.0','licenseUrl':'https://opendatacommons.org/licenses/odbl/1-0/','tileCount':len(all_tiles),'sourceTileBytes':source_bytes,'coverageBasis':'Original extracts follow 371 full-canvas camera samples across 7 viewports; Added extracts cover the high-school CPhO visit to Jilin City and USTC excursions to Changsha, Harvard, and KAUST. Detailed sources are conditional on full-canvas containment; see work/geography-notes.md.','downloadBytesThisRun':DOWNLOAD_BYTES,'requestsThisRun':REQUESTS,'coordinateSystem':'WGS84 longitude,latitude','layers':['water','park','landcover','landuse','building','transportation','boundary']} ]}
    (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    (OUT/'LICENSE.txt').write_text('Geographic data © OpenStreetMap contributors, available under the Open Database License (ODbL) 1.0.\nhttps://www.openstreetmap.org/copyright\nhttps://opendatacommons.org/licenses/odbl/1-0/\n\nThese fixed-region extracts are a derived geographic database compiled from OpenFreeMap OpenMapTiles vector tiles. The derived database is distributed under the same ODbL 1.0 terms. No additional restriction is imposed.\n\nTile service: https://openfreemap.org/\nSchema: https://openmaptiles.org/\nSource snapshot and processing provenance: manifest.json\nRebuild: uv run work/build-atlas.py\n\nCoordinates are rounded WGS84; geometry is clipped, simplified, and tile fragments deduplicated/unioned. These are map excerpts, not navigation directions.\n')
    print('TOTAL',sum(r['bytes'] for r in regions),'bytes;',DOWNLOAD_BYTES,'new download bytes;',len(all_tiles),'tiles',flush=True)


if __name__=='__main__':main()
