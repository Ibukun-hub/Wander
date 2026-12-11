# usage: python3 sheet.py out.png img1 img2 ...  (contact sheet, 3 across)
import sys
from PIL import Image,ImageDraw
fs=sys.argv[2:];W,H=520,322;n=len(fs);s=Image.new('RGB',(W*3,H*((n+2)//3)))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB').resize((W,H));ImageDraw.Draw(im).text((8,H-14),f.split('/')[-1],fill=(255,255,0));s.paste(im,((i%3)*W,(i//3)*H))
s.save(sys.argv[1])
