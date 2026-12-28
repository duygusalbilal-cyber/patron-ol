"""python scripts/iller.py ne_10m_admin_1_states_provinces.geojson (Shapely 2)"""
import json,sys
from pathlib import Path
from shapely.geometry import shape,box,Point
from shapely.ops import polylabel
from shapely.affinity import scale

def rings(geom):
    parts = getattr(geom,'geoms',[geom])
    return [[[round(x,4),round(-y,4)] for x,y in p.exterior.coords]
            for p in parts if p.geom_type=='Polygon' and p.area>.00001]

regions=[None]*81
neighbors=[]
clip=box(22,32,49,46)
for f in json.load(open(sys.argv[1]))['features']:
    props=f['properties']
    if props['adm0_a3']!='TUR' and props['adm0_a3'] not in 'GRC BGR SYR IRQ IRN AZE GEO ARM CYP CYN RUS UKR ROU'.split():
        continue
    geom=scale(shape(f['geometry']).buffer(0).intersection(clip),.78,1,origin=(0,0)).simplify(.002)
    if geom.is_empty: continue
    if props['adm0_a3']!='TUR':
        neighbors.extend(rings(geom))
        continue
    i=int(props['iso_3166_2'].split('-')[1])-1
    main=max(getattr(geom,'geoms',[geom]),key=lambda p:p.area)
    center=polylabel(main,tolerance=.001)
    # Game parcels: spread them inside the main polygon, away from the border.
    x0,y0,x1,y1=main.bounds
    pts=[Point(x0+(x1-x0)*a/30,y0+(y1-y0)*b/30) for a in range(1,30) for b in range(1,30)]
    inner=main.buffer(-center.distance(main.exterior)*.24)
    candidates=[p for p in pts if inner.contains(p)]
    chosen=[center]
    for _ in range(3):
        chosen.append(max(candidates,key=lambda p:min(p.distance(q) for q in chosen)))
    plots=[[round(p.x,4),round(-p.y,4)] for p in chosen[1:]]
    regions[i]=dict(plots=plots,paths=rings(geom),x=round(center.x,4),y=round(-center.y,4),
                    radius=round(center.distance(main.exterior),5),area=round(geom.area*111**2))
assert all(regions)
Path('js/iller.mjs').write_text('// Natural Earth 1:10m, public domain. See scripts/iller.py\nexport const regions='+json.dumps(regions,separators=(',',':'))+';\nexport const neighbors='+json.dumps(neighbors,separators=(',',':'))+';\n')
