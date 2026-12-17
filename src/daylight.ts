import { Vector2, type Scene } from 'three'

// Cosine and sine of the front door's actual angle, including blocked swings.
export function frontRotation(scene: Scene): { value: Vector2 } {
  return scene.userData.frontRotation ??= { value: new Vector2(1, 0) }
}

// Project painted light from the window planes in house coordinates. All
// surfaces share the same projection, including the view through a portal.
export const windowLight = `
uniform vec2 frontRotation;
float pane(vec2 p, vec2 halfSpan, float cols, float rows) {
  vec2 uv = (p/halfSpan*.5+.5)*vec2(cols,rows);
  vec2 edge = min(fract(uv),1.-fract(uv));
  vec2 border = halfSpan-abs(p);
  return smoothstep(.015,.064,min(edge.x,edge.y)) *
         smoothstep(.01,.055,min(border.x,border.y));
}
float sunshine(vec3 p) {
  if(p.y<3.) {
    if(p.x<7.5) {
      if(p.z < -9.) {
        // Rear window. The upper panes reach the paneled wall, and the
        // table intercepts the low rays before they reach the floor.
        float dz=p.z+15.52;
        vec2 ray=vec2(-.52,.476);
        vec2 glass=vec2(p.x-5.45,p.y-1.665)+vec2(-ray.x,ray.y)*dz;
        vec2 onTable=p.xz-vec2(5.44,-14.29)-vec2(ray.x,1.)*(.79-p.y)/ray.y;
        vec2 edge=abs(onTable)-vec2(.76,.46);
        float shade=p.y<.79 ? smoothstep(-.05,.05,max(edge.x,edge.y)) : 1.;
        return shade*pane(glass,vec2(1.17,.755),4.,2.);
      }
      float dx=p.x-3.4;
      vec2 sink=vec2(p.z+7.38-.43*dx,p.y+1.05*dx-1.78);
      // Counter blocks the lower rays. The towel and upper edges catch sun.
      if(p.y<.91 && p.y+1.05*(dx-.72)<.95) return 0.;
      return pane(sink,vec2(.99,.64),3.,2.);
    }
    if(p.z < -8.6){
      float dz=p.z+15.52;
      if(p.x>17.5) {
        vec2 windowUV=vec2(p.x-22.26+.61*dz,p.y+.548*dz-1.665);
        // The narrow gaps between the blind slats stripe the far edge of the rug.
        float edge=abs(fract((windowUV.y-.686)/.071)-.5);
        float slats=1.-smoothstep(.14,.37,edge);
        float blind=mix(1.,.09+.78*slats,smoothstep(.01,.05,windowUV.y));
        return pane(windowUV,vec2(.58,.755),1.,2.)*blind;
      }
      // Low sun through the slider, broken up by the patio rafters.
      vec2 glass=vec2(p.x-13.36+.21*dz,p.y+.365*dz-1.235);
      float rafters=smoothstep(.04,.095,abs(fract((glass.x+.13)/.94)-.5));
      return pane(glass,vec2(1.81,1.235),2.,1.) * mix(.18,1.,rafters);
    }
    if(p.x>19.) {
      float dz=.92-p.z;
      // The three pairs of panes cast a long patch across the bedroom runner.
      vec2 glass=vec2(p.x-22.52-.16*dz,p.y+.54*dz-1.62);
      vec2 desk=abs(p.xz-vec2(22.52,.37)-vec2(.16,-1.)*(.79-p.y)/.54)-vec2(1.14,.415);
      float shade=p.y<.79 ? smoothstep(-.05,.05,max(desk.x,desk.y)) : 1.;
      return shade*pane(glass,vec2(1.69,.8),3.,2.);
    }
    if(p.x>13.68) {
      // Intersect the ray with the opening, then the outward-swinging leaf.
      float dz=-1.68-p.z;
      vec2 slope=vec2(.073,.445);
      vec2 door=vec2(p.x-15.45,p.y)+vec2(-slope.x,slope.y)*dz;
      float opening=pane(door-vec2(0.,1.165),vec2(.59,1.165),1.,1.);
      float fromHinge=(.59-door.x)/max(.001,frontRotation.x-slope.x*frontRotation.y);
      float gap=smoothstep(1.15,1.21,fromHinge);
      vec2 glass=vec2(.59-fromHinge,door.y+slope.y*fromHinge*frontRotation.y-1.676);
      float light=mix(pane(glass,vec2(.36,.436),2.,1.),1.,gap);
      return opening*light*(1.15-.58*smoothstep(3.,4.85,dz));
    }
    // Low afternoon light catches the dining table. Trace back to the
    // cloth plane to keep its shadow on the floor behind the chairs.
    float dz=-1.68-p.z;
    vec2 ray=vec2(.32,.42);
    vec2 edge=abs(p.xz-vec2(10.59,-4.85)+vec2(-ray.x,1.)*(.81-p.y)/ray.y)-vec2(1.33,.66);
    float shade=p.y<.8 ? smoothstep(-.04,.04,max(edge.x,edge.y)) : 1.;
    return shade*pane(vec2(p.x-10.59-ray.x*dz,p.y+ray.y*dz-1.66),vec2(1.64,.72),4.,2.);
  }
  if(p.z < -10.48) {
    if(p.x>21.62) {
      // East window. The upper panes graze the bedspread and the lower
      // pair reach the rug. Cut off the projection beneath the mattress.
      float d=26.02-p.x;
      vec2 glass=vec2(p.z+13.+.093*d,p.y+.51*d-4.81);
      vec2 bed=abs(p.xz-vec2(23.21,-14.29)+vec2(1.,.093)*(3.84-p.y)/.51)-vec2(.56,1.08);
      float shade=p.y<3.77 && p.x<22.71 ? smoothstep(-.04,.04,max(bed.x,bed.y)) : 1.;
      return shade*pane(glass,vec2(.64,.7),2.,2.);
    }
    // The top panes reach the end of Summer's quilt. Block the lower
    // panes where the beam runs into the desk before reaching the rug.
    float d=p.z+15.52;
    vec2 ray=vec2(-.044,.556);
    vec2 desk=abs(p.xz-vec2(19.56,-15.06)-vec2(ray.x,1.)*(4.013-p.y)/ray.y)-vec2(.68,.31);
    float shade=p.y<4.01 ? smoothstep(-.04,.04,max(desk.x,desk.y)) : 1.;
    if(p.y<3.84) {
      vec2 bed=abs(p.xz-vec2(18.047,-12.91)-vec2(ray.x,1.)*(3.84-p.y)/ray.y)-vec2(1.11,.78);
      shade*=smoothstep(-.04,.04,max(bed.x,bed.y));
    }
    return shade*pane(vec2(p.x-19.56-ray.x*d,p.y+ray.y*d-4.81),vec2(.76,.7),2.,2.);
  }
  float d=-2.6-p.z;
  // Only test receivers below the quilt and cushion folds. Testing the
  // upholstery itself would break up the sunlight at every undulation.
  float shade=1.;
  if (p.y<3.68 && d>0.) {
    vec2 bed=abs(p.xz-vec2(24.77,-5.02)+vec2(-.38,1.)*(3.84-p.y)/.62)-vec2(1.1,1.02);
    shade=smoothstep(-.046,.046,max(bed.x,bed.y));
    if(p.y<3.58) {
      vec2 seat=abs(p.xz-vec2(23.405,-5.02)+vec2(-.38,1.)*(3.71-p.y)/.62)-vec2(.231,.78);
      shade*=smoothstep(-.04,.04,max(seat.x,seat.y));
    }
  }
  return .72*shade*pane(vec2(p.x-23.26-.38*d,p.y+.62*d-4.44),vec2(1.28,1.24),2.,1.);
}
`
