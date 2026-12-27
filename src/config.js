export const CONFIG = Object.freeze({
 maxBubbles:90, maxPointers:2, maxDpr:2,
 hoopRadius:.16, minRadius:.16, maxRadius:.55, growSeconds:2.4,
 rate:5, rateFalloff:5, tapCount:2, tapInterval:.18,
 liftRate:8, emitLiftThreshold:.75, maxStep:.05,
 forwardSpeed:.315, spreadSpeed:.196, riseSpeed:.315, riseVariation:.105,
 lifeSeconds:9, lifeVariation:7, popSeconds:.32,
 newbornAlpha:.65, fadeInRate:5, overlapFeather:.35, overlapDepth:.7, birthLayerOffset:1,
 largeOverlapRadius:.3, largeOverlapFloor:.5,
 nearFadeStart:1.4, nearFadeEnd:3.8, oversizeFadeStart:.14, oversizeFadeEnd:.25,
 baseColor:null, materialId:'basic', shapeId:'circle'
});


export const SOAP_CONFIG=Object.freeze({pourSeconds:1.1,stirRadians:5*Math.PI*2,keyboardStirRadians:Math.PI*2,minStirRadius:.18,maxStirRadius:1.05,maxAngleStep:Math.PI/2,maxDrops:30});
export const HILL_EXIT=Object.freeze({x:-2.2,z:-4.4,enter:.85,rearm:1.35,key:'bubble-hill.last-visit.v1'});
export const SCENERY_FADE = Object.freeze({ opacity: .08, seconds: .32, pathMargin: .9 });
export const SINGLE=Object.freeze({growth:1.25,wobble:.11,defaultRisk:'standard',presets:Object.freeze({gentle:6,standard:5,brisk:4}),key:'bubble-hill.single.v1',
 cmPerHoop:10,cap:20,celebrationSeconds:2.5,guaranteeAttempt:5,pityAfter:40,pityStep:.005,pityMax:.12,
 survival:Object.freeze([{size:1,chance:1},{size:10,chance:.2},{size:15,chance:.03},{size:20,chance:.003}])});
export const SOUND = Object.freeze({
  key:'bubble-hill.audio.v1', tracks:Object.freeze({piano:1,guitar:1.3,breeze:1,wind:1.1}), maxEffects:2,
  cooldown:{breath:1.38,pop:.50,pour:.35,stir:.65}
});
