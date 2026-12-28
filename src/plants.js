// Where each plant sits in assets/flora.webp: left, top, width, height in pixels.
// 0-2 far fir, 3 fir bough, 4 bare broad tree, 5 thicket, 6 fern clump, 7 grass, 8 ivy leaf, 9 nettle leaf, 10 fern frond,
// 11-12 bare twigs, 13 twig with dead leaves, 14 ivy, 15 long ivy, 16 dead bracken, 17-18 rhododendron leaf, 19 beech, 20 hazel, 21 chestnut leaf,
// 22 dead grass, 23 tall grass, 24 litter, 25 dead fir twig, 26 fir twig, 27 bare branch, 28 hanging moss, 29 strip of litter, 30 short grass
export const ATLAS=[2048,3328]
export const tiles=[[0,0,512,1024],[512,0,512,1024],[1024,0,512,1024],[1536,0,512,1024],[0,1024,1024,1024],[1024,1024,512,512],[1536,1024,512,512],[1024,1536,512,256],[1024,1792,256,256],[1280,1792,256,256],[1536,1536,128,512],
 [0,2048,512,512],[512,2048,512,512],[1024,2048,512,512],[1536,2048,512,512],[1024,2560,256,512],[1280,2560,256,512],[1792,2560,80,256],[1872,2560,80,256],[1792,2816,128,160],[1920,2816,128,160],[1952,2560,96,256],
 [0,3072,512,256],[1664,1536,192,512],[0,2560,512,512],[1856,1536,192,512],[1536,2560,256,512],[512,2560,512,512],[512,3072,512,128],[1024,3072,512,256],[1536,3072,512,256]]
// The same table as u0, v0, u1, v1 with v counted from the bottom.
export const spots=tiles.map(([x,y,w,h])=>[(x+2)/ATLAS[0],1-(y+h-2)/ATLAS[1],(x+w-2)/ATLAS[0],1-(y+2)/ATLAS[1]])
