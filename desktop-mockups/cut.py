from PIL import Image, ImageChops, ImageFilter
d=Image.open('desk.png').convert('RGB')
w=Image.open('wall.img').convert('RGB').resize((1920,1200),Image.LANCZOS).crop((0,60,1920,1140))
r,g,b=ImageChops.difference(d,w).split()
m=ImageChops.lighter(ImageChops.lighter(r,g),b).point(lambda v:255 if v>26 else 0)
m=m.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(3))
print('covered', sum(m.crop((600,0,1920,1000)).histogram()[128:])/(1320*1000))
m.paste(0,(345,452,560,874)); m.paste(0,(518,0,560,1020)); m.paste(0,(0,1005,328,1020)); m.paste(0,(560,0,1920,1020)); m.paste(255,(0,1020,1920,1080))
d.putalpha(m); d.save('front.png')
