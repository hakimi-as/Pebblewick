from PIL import Image
P='pictures/'
def c(s,box,o): Image.open(s).convert('RGB').crop(box).save(P+o)
c('full-day.png',(0,0,1581,540),'01-town-day.png')
c('full-day.png',(36,670,945,1535),'09-newspaper-day-41.png')
c('full-42.png',(36,670,945,1692),'10-newspaper-day-42.png')
c('full-day.png',(955,660,1560,1440),'11-villager-panel.png')
c('full-day.png',(0,1640,1581,1915),'12-letter.png')
c('full-sheet.png',(0,0,1600,633),'02-villager-faces.png')
c('full-sheet.png',(0,633,1600,1118),'03-villager-walking-sprites.png')
c('full-sheet.png',(0,1118,1600,1593),'14-buildings.png')
