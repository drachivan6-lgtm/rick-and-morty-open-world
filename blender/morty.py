"""The model measures 267 units from the soles to the hair.
All shapes are authored in game axes (+Y up, +Z forward).
"""
import math
from math import sin, cos, pi, sqrt


def build(joint, surface, oval, line, palette):
    palette.update(mSkin='f6c39f', mHair='80502a', mShirt='fff76a', mJeans='263b60',
                   mShoes='fffef4', mSole='dedfda', mInk='301f26', mPupil='160f17',
                   mEye='fffefa', mMouth='621925', mTongue='c74f6e', mTeeth='fffdfa')
    root=joint('Morty')
    root.scale=(1.44/267,)*3

    def rings(parent,name,rows,paint):
        n=len(rows[0])
        verts=[p for row in rows for p in row]
        faces=[tuple(range(n-1,-1,-1))]
        for i in range(len(rows)-1):
            for j in range(n):
                a=i*n+j
                b=i*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
        faces.append(tuple(range(len(verts)-n,len(verts))))
        return surface(parent,name,(0,0,0),verts,faces,paint)

    def loft(parent,name,levels,paint,n=32):
        return rings(parent,name,[
            [(x+rx*cos(i*math.tau/n),y,z-rz*sin(i*math.tau/n)) for i in range(n)]
            for y,x,z,rx,rz in levels],paint)

    # Narrow trouser legs and the characteristic low, outward-pointing sneakers.
    for s,tag in [(-1,'L'),(1,'R')]:
        leg=joint('Hip'+tag,root,(s*10.4,102,0))
        loft(leg,'Denim'+tag,[
            (-86,.53*s,0,4.93,5.46),(-85.6,.53*s,0,5.07,5.6),
            (-53,.35*s,.43,5.76,6.21),(-30,.24*s,.74,6.28,7.13),
            (-10,-.18*s,0,7.66,8.35), (4,-.9*s,0,8.53,9.12)],'mJeans')
        foot=joint('Ankle'+tag,leg,(s*.53,-90,0))
        foot.rotation_euler.z=s*.657
        loft(foot,'Sock'+tag,[(-4,0,0,4.45,4.7),(6,0,0,4.35,4.48)],'mShoes')
        for sole in [False,True]:
            rows=[]
            for z,w,h in [(-7,.6,6),(-6.43,4.55,9.7),(-4,6.05,10.64),
                          (1,6.83,10.82),(6,6.89,9.4),(12,6.39,6.63),
                          (17,5.04,4.61),(19.11,2.4,3.8),(19.55,.3,2.4)]:
                row=[]
                for j in range(32):
                    a=j*pi/16
                    y=(.98+.98*sin(a)) if sole else (1.25+(h-1.25)*max(0,sin(a))**.61)
                    row.append((w*cos(a)*(1.02 if sole else 1),y-12,z))
                rows.append(row)
            rings(foot,('Outsole' if sole else 'Shoe')+tag,rows,'mSole' if sole else 'mShoes')

    loft(root,'Waist',[(98,0,0,14.4,8.5),(100,0,0,17.4,10.3),
                      (106,0,0,18,11.1),(110,0,0,17.5,10.8)],'mJeans')
    spine=joint('Torso',root,(0,106,0))
    loft(spine,'TeeBody',[
        (-.4,0,0,18.43,12.42),(0,0,0,19.5,13.13),(.65,0,0,19.99,13.32),
        (16,0,0,20.04,13.23),(45,0,0,19.51,12.72),(66,0,-.32,19.89,13.12),
        (76,0,-.27,20.4,13.32),(82,0,-.2,19.98,12.87),(87,0,0,18.27,12.04),
        (92,0,0,14.5,10.99),(96,0,0,10.1,9.33),(98,0,0,6.5,6.5)],'mShirt',48)
    for s,tag in [(-1,'L'),(1,'R')]:
        arm=joint('Shoulder'+tag,spine,(s*18,78,0))
        loft(arm,'ShortSleeve'+tag,[
            (-28,4.85*s,0,6.28,7.22),(-27.55,4.85*s,0,6.59,7.52),
            (-14,4.14*s,0,6.9,8.06),(-7,3.3*s,0,6.85,8.29),
            (0,1.48*s,0,6.84,8.31),(6,-.94*s,0,6.71,7.76),
            (11,-4.63*s,0,5.63,6.14),(14,-8.77*s,0,3.9,4.83)],'mShirt')
        loft(arm,'UpperArm'+tag,[(-49,5.42*s,.1,3.92,4.03),
             (-42,5.32*s,.14,4.12,4.23),(-22,5*s,0,4.26,4.35)],'mSkin')
        elbow=joint('Elbow'+tag,arm,(5.42*s,-47,0))
        loft(elbow,'LowerArm'+tag,[(-37,.41*s,2.11,3.72,4.33),(-33,.39*s,1.73,3.5,3.82),
             (-17,.37*s,.77,3.96,4.02),(-4,0,.2,4.12,4.19),
             (0,0,0,4.14,4.18),(3,0,0,3.12,3.26)],'mSkin')
        hand=joint('Hand'+tag,elbow,(.4*s,-35,2))
        oval(hand,'Palm'+tag,(0,-3.63,.32),(3.79,6.5,5.68),'mSkin')
        for i in range(4):
            z=(i-1.5)*2.54
            length=[5.7,7.36,8.25,7.34][i]
            loft(hand,'Digit'+tag+str(i),[
                (-6-length,0,z*1.14,.32,.32),(-5.4-length,.4*s,z*1.14,1.06,1.01),
                (-4.7-length,1.07*s,z*1.12,1.32,1.19),(-8,1.6*s,z,1.6,1.38),
                (-4,1.32*s,z*.9,1.68,1.44)],'mSkin',14)
        oval(hand,'Thumb'+tag,(-2.61*s,-4.53,4.06),(1.99,5.24,2.15),'mSkin',s*.34)

    # A head-center pivot lets Morty turn without opening a gap at the collar.
    head=joint('Head',spine,(0,118,0))
    oval(head,'Cheeks',(0,0,0),(31.85,31.68,31.54),'mSkin',detail=2)
    for s in [-1,1]:
        oval(head,'MortyEar',(s*30,-10,1.2),(5.4,6.15,4.7),'mSkin')

    # Sweep a continuous cap from the curved forehead edge over the crown.
    # The hairline dips in front of both ears and rounds off at the nape.
    rows=[]
    for i in range(33):
        row=[]
        t=i/32
        for j in range(80):
            a=math.tau*j/80
            front=cos(a)
            border=1.84-(1.36*front**.72 if front>0 else .44*front)
            theta=border*(1-.999*t)
            width=31.37+3.68*(1-math.exp(-17*t))
            height=31.38+11.61*(1-math.exp(-9*t))
            tuft=1+.016*sin(5*a+theta*2)*sin(theta)**2
            row.append((sin(a)*width*sin(theta)*tuft,
                        height*cos(theta),front*width*sin(theta)*tuft-3.6*(1-math.exp(-7*t))))
        rows.append(row)
    rings(head,'HairCap',rows,'mHair')

    def face(x,y,extra=.35):
        return (x,y,31.54*sqrt(max(.001,1-(x/31.85)**2-(y/31.68)**2))+extra)

    for s,tag in [(-1,'L'),(1,'R')]:
        eye=joint('Eye'+tag,head,(s*13.39,6.38,27.87))
        # The silhouette shader handles the outer arc. Trace the seam with
        # the cheek for the rest of the eye, including the bridge of the nose.
        contour=[]
        for i in range(65):
            a=math.tau*i/64
            lo,hi=0,pi
            for _ in range(18):
                b=(lo+hi)/2
                x,y,z=11.13*sin(b)*cos(a),11.23*sin(b)*sin(a),7.73*cos(b)
                if ((x+s*13.39)/31.85)**2+((y+6.38)/31.68)**2+((z+27.87)/31.54)**2>1:
                    lo=b
                else:
                    hi=b
            contour.append((x,y,z))
        line(eye,'EyeRim'+tag,contour,.385,'mInk')
        oval(eye,'Sclera'+tag,(0,0,0),(11.13,11.23,7.73),'mEye',detail=2)
        # A small hand-drawn, irregular pupil follows the curved eye surface.
        gaze=joint('Gaze'+tag,eye)
        star=[(0,0,7.93)]
        for i in range(18):
            a=i*math.tau/18
            r=(1.49 if i%2 else .99)+.12*sin(5*a+s)
            star.append((r*cos(a),r*sin(a),7.88))
        surface(gaze,'Pupil'+tag,(0,0,0),star,[(0,i+1,(i+1)%18+1) for i in range(18)],'mPupil')
        brow=joint('Brow'+tag,head,(s*14,19.54,0))
        points=[]
        for i in range(11):
            u=i/5-1
            x=s*(14+5.73*u)
            y=19.54+.92*(1-u*u)-1.12*u
            points.append((x-s*14,y-19.54,face(x,y,.75)[2]))
        line(brow,'BrowInk'+tag,points,.362,'mInk')
        line(head,'Lid'+tag,[face(s*(13.39+j),6+.024*j*j,.67) for j in [-9,-6,-3,0,3,6,9]],.46,'mInk')

    # The nose is an open curl in the drawing. A raised bridge and a
    # partial contour preserve that shape in frontal and oblique views.
    oval(head,'NoseTip',(0,-6.18,31.14),(2.93,2.68,3.42),'mSkin')
    line(head,'NoseCurl',[(-.92,-3.09,31.97),(.93,-4.23,33.48),(2.51,-6.41,33.24),
         (1.44,-8.03,33.33),(-.58,-8.5,32.87),(-2.7,-7.76,31.69)],.357,'mInk')
    line(head,'RestMouth',[face(x,-15.86+.024*x*x,.57) for x in [-9,-6,-3,0,3,6,9]],.406,'mInk')

    # Project each mouth layer onto the cheek curve. Both expressions
    # stay inside the head at rest and slide out as a unit at runtime.
    def patch(parent,name,cx,cy,rx,ry,bend,offset,paint):
        points=[face(cx,cy,offset)]
        faces=[]
        n=48
        for j in range(1,6):
            for i in range(n):
                a=math.tau*i/n
                x,y=cos(a)*j/5,sin(a)*j/5
                points.append(face(cx+rx*x,cy+ry*y+bend*x*x,offset))
                k=(j-1)*n+i+1
                nxt=(j-1)*n+(i+1)%n+1
                faces.append((0,k,nxt) if j==1 else (k-n,k,nxt,nxt-n))
        surface(parent,name,(0,0,0),points,faces,paint)

    for smile in [True,False]:
        mouth=joint('Grin' if smile else 'Gasp',head,(0,0,-15))
        w,h,bend=(13.21,3.98,2.38) if smile else (10.13,6.28,-.85)
        patch(mouth,'Lip',0,-15,w+.49,h+.51,bend,.5,'mInk')
        patch(mouth,'MouthInside',0,-15,w,h,bend,.79,'mMouth')
        if not smile:
            patch(mouth,'Tongue',-1.84,-19.2,4.05,1.63,.34,1.06,'mTongue')
        for row in ([1,-1] if smile else [1]):
            teeth=7 if smile else 5
            for i in range(teeth):
                x=(i-(teeth-1)/2)*3.01
                y=-15+bend*(x/w)**2+row*(h*sqrt(1-(x/w)**2)-1.03+.18*sin(i*2.4))
                patch(mouth,'Tooth',x,y,1.32,1.01,0,1.21,'mTeeth')
    return root
