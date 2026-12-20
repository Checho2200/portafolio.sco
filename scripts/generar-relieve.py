"""Regenera los archivos locales del mapa con Python, NumPy, SciPy y Pillow.

Los archivos ya vienen generados. La web en funcionamiento no necesita Python
ni acceso a los servidores de cartografía. Ejecutar este archivo descarga las
teselas de Mapzen Terrarium y los límites nacionales de Natural Earth.
Las alturas se almacenan en metros. Los colores representan intervalos de
elevación y una aproximación de las zonas áridas de la costa.
"""
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from PIL import Image, ImageDraw
from tempfile import TemporaryDirectory
import json, math
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt, label, binary_closing

project=Path(__file__).resolve().parents[1]
workspace=TemporaryDirectory()
cache=Path(workspace.name)
target=project/"public"/"map"
target.mkdir(exist_ok=True)
zoom=6
west,south,east,north=-83,-19.4,-67.5,0.3
width,height=745,943

def read(url,name):
    path=cache/name
    if not path.exists():
        with urlopen(url,timeout=20) as response:
            path.write_bytes(response.read())
    return path.read_bytes()

def tile_x(lon):
    return (lon+180)/360*2**zoom

def tile_y(lat):
    return (1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*2**zoom

x0,x1=math.floor(tile_x(west)),math.floor(tile_x(east))
y0,y1=math.floor(tile_y(north)),math.floor(tile_y(south))

def download(coords):
    x,y=coords
    data=read(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{x}/{y}.png",f"{x}-{y}.png")
    img=np.asarray(Image.open(BytesIO(data)).convert("RGB"),dtype=np.float32)
    return x,y,img[:,:,0]*256+img[:,:,1]+img[:,:,2]/256-32768

tiles=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),dtype=np.float32)
with ThreadPoolExecutor(max_workers=8) as pool:
    for x,y,tile in pool.map(download,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):
        tiles[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=tile
    country_data=json.loads(read("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson","countries10.geojson"))

def pixel(lon,lat):
    return ((lon-west)/(east-west)*(width-1),(north-lat)/(north-south)*(height-1))

def country_mask(features):
    mask=Image.new("L",(width,height))
    draw=ImageDraw.Draw(mask)
    for feature in features:
        geo=feature["geometry"]
        for poly in ([geo["coordinates"]] if geo["type"]=="Polygon" else geo["coordinates"]):
            draw.polygon([pixel(lon,lat) for lon,lat in poly[0]],fill=255)
            for hole in poly[1:]:
                draw.polygon([pixel(lon,lat) for lon,lat in hole],fill=0)
    return np.asarray(mask)>0

features=[f for f in country_data["features"] if f["properties"]["ADM0_A3"] in ["PER","ECU","COL","BRA","BOL","CHL"]]
peru=country_mask([f for f in features if f["properties"]["ADM0_A3"]=="PER"])
land=country_mask(features)
xs,ys=np.meshgrid(np.linspace(west,east,width),np.linspace(north,south,height))
alt=map_coordinates(tiles,[(tile_y(ys)-y0)*256-0.5,(tile_x(xs)-x0)*256-0.5],order=1)
alt=np.clip(alt,0,6700)*land


def rgb(value):
    return np.array([int(value[i:i+2],16) for i in (0,2,4)],dtype=np.float32)

def gradient(heights,stops):
    return np.stack([np.interp(heights,[s[0] for s in stops],[rgb(s[1])[i] for s in stops]) for i in range(3)],axis=-1)


# Render a single hillshade from the source elevations at ~2.3 km per pixel.
wet=gradient(alt,[(0,"286558"),(300,"408164"),(1100,"67945f"),(1900,"92ab74"),(3000,"b8b280"),(4000,"b09c79"),(4800,"c2ae92"),(5350,"e9e6da"),(6000,"f4f7ff")])
dry=gradient(alt,[(0,"e8d59f"),(500,"dbbc87"),(2000,"ba9668"),(3500,"b39976"),(4400,"c0a98b"),(5100,"d8c9b0"),(5700,"f4f7ff")])
# Shift the western slope inland as the coastline moves east to the south.
coast=np.interp(ys,[-19.4,-17,-15,-13,-11,-9,-7,-5,-3],[-70,-72,-75.3,-76.5,-77.6,-78.6,-79.7,-81.1,-80.4])
dryness=np.clip((coast+2.9-xs)/1.9,0,1)*np.clip((-ys-3.5)/2.4,0,1)
color=wet+(dry-wet)*dryness[:,:,None]
dy,dx=np.gradient(gaussian_filter(alt,0.85))
slope=(dx+dy)/2300
light=1+.38*np.tanh(2*slope)
color=color*light[:,:,None]
# Recover the lake surface directly from the connected, flat DEM pixels at the southern border.
lake_x,lake_y=map(round,pixel(-69.55,-15.8))
lake_level=alt[lake_y,lake_x]
flat=np.abs(alt-lake_level)<0.80
connected,n=label(binary_closing(flat,iterations=1))
component=connected[lake_y,lake_x]
assert component>0
titicaca=connected==component
color[titicaca]=rgb("4189ae")
print("Lake pixels",int(titicaca.sum()))
edge_distance=distance_transform_edt(peru)
edge=peru & (edge_distance<2)
color[edge]=color[edge]*0.53+rgb("e2e9c7")*0.47
color=np.clip(color,0,255).astype("uint8")
alpha=peru.astype("uint8")*255
Image.fromarray(np.dstack([color,alpha])).save(target/"peru-relieve.webp",quality=94)
surface=gaussian_filter(alt,.9)[::3,::3]
assert surface.shape==(315,249)
(target/"peru-altitudes.bin").write_bytes(np.rint(surface).astype("<u2").tobytes())
print("Terrain",surface.shape,"max",int(surface[peru[::3,::3]].max()),"m")
workspace.cleanup()
