/* The cel light (commission 10): one way of lighting for everything in the game: land, plants, people, houses, water.

   - BANDS. The sun falls in clear steps (shade, half, full) with edges kept crisp at any distance: an edge is as wide as
     one pixel (fwidth), so it neither blurs close up nor crawls far off. The shadows things cast belong to the same
     bands: where a shadow falls, the light is simply the shade. Shade is a colour of its own (the look's, light.js),
     with a second, deeper step under things.
   - THE LAMP (a lantern, a level's glow) falls in pools: steps of light round the traveller.
   - A RIM of light on the edges of figures (CEL_RIM), a drawn HIGHLIGHT on what is glossy (the `edge` attribute's w).
   - INNER LINES: where two faces of a part meet at a corner, a thin tinted line (CEL_EDGE), from how far each point is
     from its face's corners, worked out when the model is built (kit.js). Never thicker than the material says, so they
     fade as things get small. The outer contour is outline.js.
   - DRAWN SURFACES (CEL_SURF): a texture from paint.js holds shapes, not shading: tones, joints, dark and light marks as
     distance fields, cut crisp here at any size.

   celMat(options, features) makes a material; features: { edge: metres, surf, leaf, rim, up, actor }. patch(mat, key, fn)
   adds to its shader (sway, joints...), as often as wanted: never set onBeforeCompile by hand. */
import * as THREE from 'three';
import { Q } from './quality.js';

const fogBandsOn = () => !!Q.fogBands;

/* ---------- numbers every cel material shares ---------- */
const CEL = {
  // where the half and the full light begin (the cosine to the sun), how strong the half is, how wide an edge at least
  celE: { value: new THREE.Vector4(0.02, 0.4, 0.62, 0.006) },
  celInk: { value: new THREE.Color(0x2a2a3a) }, // what the lines lean toward
  celSunW: { value: new THREE.Vector3(0, 1, 0) }, // toward the sun, in the world
  celPool: { value: null }, // the lamps of the place you are in, seen from above (pools.js)
  celPoolBox: { value: new THREE.Vector4(0, 0, 1, 0) }, // its corner, 1 / its size, and how strong (0: none)
  // the nearest lamps out of doors at night (lamps.js, High): where, and how far each reaches (0: none)
  celLamps: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
  celLampC: { value: new THREE.Color(1.0, 0.68, 0.36) },
  celCloudT: { value: null }, // the clouds' shadows (clouds.js): where they lie, from above
  celCloud: { value: new THREE.Vector4(0, 0, 1 / 2400, 0) }, // where that picture begins, 1 / its size, how dark (0: none)
  celBounce: { value: new THREE.Color(0, 0, 0) }, // the light the sunny ground throws back up
  celFlat: { value: 0 }, // 1: indoors, where the sun does not come
};
/* The look says how many bands there are (3 at home, 2 in other worlds) and how soft (0 to 1). */
function setBands(bands, soft) {
  const e = CEL.celE.value;
  if (Math.round(bands || 3) <= 2) e.set(0.12, 0.12, 1, 0);
  else e.set(0.02, 0.4, 0.62, 0);
  e.w = 0.004 + 0.02 * Math.max(0, Math.min(1, soft === undefined ? 0.2 : soft));
}
setBands(3, 0.2);

/* ---------- the shared pieces of shader ---------- */
const SC = THREE.ShaderChunk;
const PARS = `
#ifdef TOON
uniform vec4 celE; uniform vec3 celInk; uniform float celFlat;
uniform sampler2D celPool; uniform vec4 celPoolBox;
uniform vec4 celLamps[ 6 ]; uniform vec3 celLampC; uniform sampler2D celCloudT; uniform vec4 celCloud; uniform vec3 celBounce;
// 0 below e, 1 above it, an edge one pixel wide
float cut(float e, float v) { float w = fwidth(v) * 0.7 + celE.w; return smoothstep(e - w, e + w, v); }
float cutS(float e, float v) { float w = fwidth(v) * 0.7 + 0.0005; return smoothstep(e - w, e + w, v); }
// several at once, which costs no more than one
vec3 cuts(vec3 e, float v) { float w = fwidth(v) * 0.7 + celE.w; return smoothstep(e - w, e + w, vec3(v)); }
#endif
`;
// varyings of the inner lines and the gloss
SC.color_pars_vertex += `
#ifdef TOON
#ifdef CEL_EDGE
attribute vec4 edge; varying vec4 vEdge;
#endif
#endif
`;
SC.color_vertex += `
#ifdef CEL_EDGE
vEdge = vec4((1.0 - edge.xyz) * 16.0, max(0.0, -edge.w)); // (a model without the attribute has no lines)
#endif
`;
SC.color_pars_fragment += `
#ifdef CEL_EDGE
varying vec4 vEdge;
#endif
${PARS}`;
// surfaces: shapes from distance fields (paint.js): r a tone, g the joints (0.5 is a joint's edge), b dark marks, a light
SC.map_fragment = `
#ifdef TOON
float celBump = 0.0; float celGloss = 0.0; float celShine = 0.0;
#ifdef CEL_EDGE
celGloss = vEdge.w;
#endif
#endif
#ifdef USE_MAP
  vec4 tx = texture2D( map, vMapUv );
  #ifdef CEL_SURF
    // (drawn after the vertex colours: color_fragment, below)
  #elif defined( CEL_LEAF )
    // a crown's leaves: they break the edge of the light into leaf shapes, and pick out clumps lighter and darker
    celBump = ( tx.r - 0.5 ) * 1.5;
    diffuseColor.rgb *= 1.0 + 0.1 * ( cutS( 0.62, tx.r ) - cutS( 0.6, 1.0 - tx.r ) );
  #else
    diffuseColor *= tx;
  #endif
#endif
`;
SC.color_fragment += `
#if defined( CEL_SURF ) && defined( USE_MAP ) && defined( CEL_LITE )
    diffuseColor.rgb *= ( 0.78 + 0.44 * tx.r ) * ( 0.45 + 0.55 * smoothstep( 0.4, 0.6, tx.g ) ); // (tones and joints)
#elif defined( CEL_SURF ) && defined( USE_MAP )
    diffuseColor.rgb *= 0.78 + 0.44 * tx.r;
    vec3 sw = fwidth( tx.abg ) * 0.7 + 0.0005, se = smoothstep( 0.5 - sw, 0.5 + sw, tx.abg );
    // far off, joints and marks finer than a pixel or two run together: there they give way to a tone between
    vec2 ft = fwidth( vMapUv );
    se = mix( se, vec3( 0.15, 0.15, 0.8 ), smoothstep( 0.012, 0.04, max( ft.x, ft.y ) ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.13 + 0.025, se.x );
    diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.74, 0.74, 0.8 ), se.y );
    diffuseColor.rgb = mix( mix( diffuseColor.rgb * 0.42, celInk, 0.12 ), diffuseColor.rgb, se.z );
#endif
`;
SC.normal_fragment_begin += `
#if defined( TOON ) && defined( CEL_FRONT )
normal = normalize( vNormal ); // both faces of a leaf or a blade are lit alike
#endif
`;
/* Shadows, weighed between the grains of the shadow map: a clean edge once cut in two (below), and gone softly at the far
   edge. The device itself compares and weighs four grains at each reading. */
SC.shadowmap_pars_fragment = SC.shadowmap_pars_fragment.replace(
  'float getShadow( sampler2DShadow shadowMap,',
  `float getShadow( sampler2DShadow m, vec2 size, float strength, float bias, float radius, vec4 c ) {
    c.xyz /= c.w; c.z += bias;
    vec2 e = abs( c.xy - 0.5 ) * 2.0; float far = max( e.x, e.y );
    if ( far >= 1.0 || c.z > 1.0 ) return 1.0;
    vec2 p = c.xy * size - 0.5, f = fract( p ), b = ( floor( p ) + 0.5 ) / size, d = 1.0 / size;
    float s;
    if ( radius > 1.5 ) {
      // finer (High): four by four grains, weighed, in four readings
      vec2 w0 = 3.0 - 2.0 * f, w1 = 1.0 + 2.0 * f, o0 = ( 2.0 - f ) / w0 - 1.0, o1 = f / w1 + 1.0;
      s = ( texture( m, vec3( b + o0 * d, c.z ) ) * w0.x * w0.y + texture( m, vec3( b + vec2( o1.x, o0.y ) * d, c.z ) ) * w1.x * w0.y
        + texture( m, vec3( b + vec2( o0.x, o1.y ) * d, c.z ) ) * w0.x * w1.y + texture( m, vec3( b + o1 * d, c.z ) ) * w1.x * w1.y ) / 16.0;
    } else s = texture( m, vec3( b + f * f * ( 3.0 - 2.0 * f ) * d, c.z ) );
    return mix( 1.0, mix( s, 1.0, smoothstep( 0.86, 1.0, far ) ), strength );
  }
  float getShadowWas( sampler2DShadow shadowMap,`,
);
/* How much sun comes to a point: 0 in the shade. With one box of shadow (shadows.js) its edge is cut crisp. With three
   (High) the finest box the point lies in is asked, handing over to the next toward its rim, and the edge is a little
   soft, a hand wide close by, as real shade is. */
const SUN_SHADE = `
#if defined( TOON ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
#define SUNBOX( i ) getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, 1.0, directionalLightShadows[ i ].shadowBias, 2.0, vDirectionalShadowCoord[ i ] )
float sunShade() {
  #if NUM_DIR_LIGHT_SHADOWS > 2
    vec2 a = abs( vDirectionalShadowCoord[ 0 ].xy - 0.5 ) * 2.0, b = abs( vDirectionalShadowCoord[ 1 ].xy - 0.5 ) * 2.0;
    float ra = smoothstep( 0.8, 0.95, max( a.x, a.y ) ), rb = smoothstep( 0.8, 0.95, max( b.x, b.y ) ), s;
    if ( ra < 1.0 ) { s = SUNBOX( 0 ); if ( ra > 0.0 ) s = mix( s, SUNBOX( 1 ), ra ); }
    else if ( rb < 1.0 ) { s = SUNBOX( 1 ); if ( rb > 0.0 ) s = mix( s, SUNBOX( 2 ), rb ); }
    else s = SUNBOX( 2 );
    return smoothstep( 0.18, 0.82, s );
  #else
    return cutS( 0.5, getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) );
  #endif
}
#endif
`;
SC.shadowmap_pars_fragment += SUN_SHADE;
// A person or a creature stands wholly in the light or in the shade: one point just sunward of them is asked.
SC.shadowmap_pars_vertex += `
#ifdef CEL_ACTOR
uniform vec3 celSunW;
#endif
`;
SC.shadowmap_vertex = `#ifdef CEL_ACTOR
#ifdef USE_SHADOWMAP
worldPosition = modelMatrix * vec4( 0.0, 1.0, 0.0, 1.0 ) + vec4( celSunW * 1.6, 0.0 );
#endif
#endif
${SC.shadowmap_vertex}`;
// the light itself
const WAS = SC.lights_fragment_begin;
SC.lights_fragment_begin = `
#ifdef TOON
#ifdef CEL_LITE
{
  // Fallback: the same bands, with less asked of the device: two steps of sun, one of shade
  float nl = dot( normal, directionalLights[ 0 ].direction ) + celBump;
  #ifdef CEL_GROUND
    nl = nl / max( 0.05, dot( hemisphereLights[ 0 ].direction, directionalLights[ 0 ].direction ) ) - 0.45;
  #endif
  vec3 light = hemisphereLights[ 0 ].skyColor + directionalLights[ 0 ].color * ( celE.z * smoothstep( celE.x - 0.02, celE.x + 0.02, nl ) + ( 1.0 - celE.z ) * smoothstep( celE.y - 0.02, celE.y + 0.02, nl ) );
  #if NUM_POINT_LIGHTS > 0
    if ( pointLights[ 0 ].color.r > 0.01 ) {
      float pl = 1.0 - length( pointLights[ 0 ].position + vViewPosition ) / max( 0.01, pointLights[ 0 ].distance );
      light += pointLights[ 0 ].color * ( 0.5 * step( 0.15, pl ) + 0.5 * step( 0.5, pl ) );
    }
  #endif
  if ( celPoolBox.w > 0.0 ) {
    vec4 pt = texture2D( celPool, ( ( cameraPosition - vViewPosition * mat3( viewMatrix ) ).xz - celPoolBox.xy ) * celPoolBox.z );
    light += pt.rgb * ( celPoolBox.w * ( 0.45 * step( 0.16, pt.a ) + 0.5 * step( 0.5, pt.a ) ) );
  }
  vec3 c = material.diffuseColor * light;
  float m = max( c.r, max( c.g, c.b ) );
  reflectedLight.directDiffuse = m > 0.8 ? c * ( ( 0.8 + ( m - 0.8 ) * 0.3 ) / m ) : c;
}
#else
{
  vec3 V3 = normalize( vViewPosition );
  float shade = 1.0;
  vec3 light = vec3( 0.0 );
  #if NUM_HEMI_LIGHTS > 0
    // the shade: the sky's colour, and a deeper step on what faces the ground
    float up = dot( normal, hemisphereLights[ 0 ].direction ) + celBump * 0.25;
    light = mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, cut( -0.5, up ) );
  #endif
  #if NUM_DIR_LIGHTS > 0
    float nl = dot( normal, directionalLights[ 0 ].direction ) + celBump;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if ( receiveShadow ) shade = sunShade();
    #endif
    if ( celCloud.w > 0.0 ) {
      // a cloud's shadow passing over the land
      float cl = texture2D( celCloudT, ( ( cameraPosition - vViewPosition * mat3( viewMatrix ) ).xz + celCloud.xy ) * celCloud.z ).r;
      shade *= 1.0 - celCloud.w * smoothstep( 0.46, 0.56, cl );
    }
    vec2 th = celE.xy;
    #ifdef CEL_GROUND
      // the land's bands are measured against how high the sun stands, so its slopes always show their form
      float su = max( 0.05, dot( hemisphereLights[ 0 ].direction, directionalLights[ 0 ].direction ) );
      th.y = su * 0.9 - 0.02; th.x = su * 0.5;
    #endif
    vec3 lb = cuts( vec3( th, 0.0 ), nl );
    float lit = mix( celE.z * lb.x, 1.0, lb.y ) * shade;
    light += directionalLights[ 0 ].color * lit;
    // the sunny ground lights what faces it: eaves, chins, the undersides of leaves
    light += celBounce * smoothstep( 0.45, -0.75, dot( normal, hemisphereLights[ 0 ].direction ) ) * ( 0.45 + 0.55 * shade );
    #ifdef CEL_RIM
      float rm = 1.0 - dot( normal, V3 );
      light += directionalLights[ 0 ].color * 0.3 * cut( 0.68, rm ) * cut( -0.25, nl ) * ( 0.35 + 0.65 * shade );
    #endif
    if ( celGloss > 0.02 ) {
      float h = dot( normal, normalize( directionalLights[ 0 ].direction + V3 ) );
      reflectedLight.directSpecular = ( directionalLights[ 0 ].color * ( 0.25 + 0.75 * shade ) + light * 0.3 ) * cut( 1.0 - 0.09 * ( 0.35 + celGloss ), h ) * ( 0.25 + 0.6 * celGloss );
    }
  #endif
  #if NUM_POINT_LIGHTS > 0
    // the lantern: pools of light in steps
    if ( pointLights[ 0 ].color.r > 0.01 ) {
    vec3 lv = pointLights[ 0 ].position + vViewPosition;
    float ld = length( lv ), lc = max( 0.01, pointLights[ 0 ].distance ), lf = clamp( 1.0 - ld / lc, 0.0, 1.0 );
    float pl = lf * ( 0.62 + 0.38 * dot( normal, lv / max( ld, 0.01 ) ) ) + celBump * 0.12;
    float steps = dot( vec3( 0.3, 0.3, 0.4 ), cuts( vec3( 0.1, 0.32, 0.56 ), pl ) );
    #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
      if ( steps > 0.0 && receiveShadow ) steps *= smoothstep( 0.2, 0.8, getPointShadow( pointShadowMap[ 0 ], pointLightShadows[ 0 ].shadowMapSize, pointLightShadows[ 0 ].shadowIntensity, pointLightShadows[ 0 ].shadowBias, pointLightShadows[ 0 ].shadowRadius, vPointShadowCoord[ 0 ], pointLightShadows[ 0 ].shadowCameraNear, pointLightShadows[ 0 ].shadowCameraFar ) );
    #endif
    light += pointLights[ 0 ].color * steps;
    }
    #if NUM_POINT_LIGHT_SHADOWS > 0
    // the other lamps near by, without shadows
    if ( celLamps[ 0 ].w + celLamps[ 1 ].w + celLamps[ 5 ].w > 0.0 ) {
      vec3 wp = cameraPosition - vViewPosition * mat3( viewMatrix ), wm = normal * mat3( viewMatrix );
      float all = 0.0, own = 0.0; // (the last of them is the light a traveller who sees in the dark sees by: wide and pale)
      for ( int i = 0; i < 6; i ++ ) {
        vec3 to = celLamps[ i ].xyz - wp;
        float ds = length( to ), lf = clamp( 1.0 - ds / max( 0.01, celLamps[ i ].w * 1.35 ), 0.0, 1.0 );
        float st = dot( vec3( 0.3, 0.3, 0.4 ), cuts( vec3( 0.1, 0.32, 0.56 ), lf * ( 0.62 + 0.38 * dot( wm, to / max( ds, 0.01 ) ) ) ) ) * step( 0.01, celLamps[ i ].w );
        if ( i == 5 ) own = st; else all += st;
      }
      light += celLampC * min( 0.8, all ) * ( 1.0 - 0.6 * clamp( light.r, 0.0, 1.0 ) ) + vec3( 0.36, 0.35, 0.33 ) * own;
    }
    #endif
  #endif
  // the lamps of the place: pools of light in steps, a little stronger on what faces them
  if ( celPoolBox.w > 0.0 ) {
    vec2 pu = ( ( cameraPosition - vViewPosition * mat3( viewMatrix ) ).xz - celPoolBox.xy ) * celPoolBox.z;
    vec4 pt = texture2D( celPool, pu );
    if ( pt.a > 0.02 ) {
      vec3 wn = normal * mat3( viewMatrix );
      float pl = pt.a * ( 0.86 + 0.14 * wn.y ) + celBump * 0.1;
      if ( abs( wn.y ) < 0.9 ) {
        vec2 gr = vec2( texture2D( celPool, pu + vec2( 0.006, 0.0 ) ).a, texture2D( celPool, pu + vec2( 0.0, 0.006 ) ).a ) - pt.a;
        pl += 0.16 * pt.a * dot( wn.xz, gr / max( length( gr ), 0.01 ) );
      }
      light += pt.rgb * ( celPoolBox.w * dot( vec3( 0.34, 0.3, 0.36 ), cuts( vec3( 0.13, 0.36, 0.62 ), pl ) ) );
    }
  }
  // nothing burns out: past full light, colour is eased rather than cut off
  vec3 c = material.diffuseColor * light;
  #ifdef CEL_CHROME
  {
    // polished metal as it is drawn: the sky in it in bands, a dark line at the horizon, and the ground below
    float ry = dot( reflect( - V3, normal ), hemisphereLights[ 0 ].direction );
    vec3 b = mix( vec3( 0.50, 0.43, 0.42 ), vec3( 0.20, 0.19, 0.27 ), cut( -0.2, ry ) );
    b = mix( b, vec3( 1.12, 1.10, 1.06 ), cut( 0.02, ry ) );
    b = mix( b, vec3( 0.84, 0.91, 1.0 ), cut( 0.2, ry ) );
    b = mix( b, vec3( 0.56, 0.68, 0.88 ), cut( 0.62, ry ) );
    c = b * mix( vec3( 1.0 ), material.diffuseColor, 0.62 ) * ( 0.25 * light + 0.75 * dot( light, vec3( 0.34 ) ) );
  }
  #endif
  float m = max( c.r, max( c.g, c.b ) );
  if ( m > 0.78 ) c *= ( 0.78 + ( m - 0.78 ) / ( 1.0 + ( m - 0.78 ) * 3.2 ) ) / m;
  reflectedLight.directDiffuse = c + reflectedLight.directSpecular;
}
#endif
#else
${WAS}
#endif
`;
const wasMaps = SC.lights_fragment_maps,
  wasEnd = SC.lights_fragment_end;
SC.lights_fragment_maps = `#ifndef TOON\n${wasMaps}\n#endif`;
SC.lights_fragment_end = `#ifndef TOON\n${wasEnd}\n#endif`;

/* Distance fades into the air in soft steps, so ridges stack like a painting: the frame turns the steps on with a
   negative near distance (run.js). Before the fog, the inner lines are drawn: over the light, under the air. */
const STEPS = 5;
SC.fog_fragment = `
#if defined( TOON ) && defined( CEL_EDGE )
{
  vec3 fw = max( fwidth( vEdge.xyz ), vec3( 1e-5 ) );
  vec3 w = min( fw * 1.05, vec3( CEL_EDGE ) ); // a pixel or so, never wider than this many metres
  vec3 a = clamp( ( w - vEdge.xyz ) / fw + 0.5, 0.0, 1.0 ) * clamp( w / fw, 0.0, 1.0 );
  float ln = max( a.x, max( a.y, a.z ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( gl_FragColor.rgb * 0.45, celInk * 0.8, 0.22 ), ln * 0.85 );
}
#endif
#if defined( TOON ) && ! defined( CEL_BLEND )
gl_FragColor.a = celShine; // what gives light of its own; the glow (post.js) is taken only from that
#endif
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor;
    if ( fogNear < -999.0 ) {
      // a long view (High, by day): the air thickens evenly with distance and never quite hides what is great and far
      float fb = ( 1.0 - exp( -2.4 * pow( vFogDepth / fogFar, 1.15 ) ) ) * 8.0, fi = floor( fb );
      fogFactor = min( 0.97, mix( fb, fi + smoothstep( 0.2, 0.8, fb - fi ), 0.6 ) / 8.0 );
    } else fogFactor = smoothstep( abs( fogNear ), fogFar, vFogDepth );
    if ( fogNear < 0.0 && fogNear > -999.0 ) {
      float fb = fogFactor * ${STEPS}.0, fi = floor( fb );
      fogFactor = mix( fogFactor, ( fi + smoothstep( 0.35, 0.65, fb - fi ) ) / ${STEPS}.0, 0.8 );
    }
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;

/* ---------- materials ---------- */
// Add fn(shader) to a material's shader; key names the change (materials with the same keys share a program).
function patch(mat, key, fn) {
  const was = mat.userData.patches || (mat.userData.patches = []);
  was.push([key, fn]);
  mat.onBeforeCompile = (sh, r) => {
    for (const [, f] of was) f(sh, r);
  };
  mat.customProgramCacheKey = () => was.map((p) => p[0]).join('|');
  return mat;
}
const shared = (sh) => Object.assign(sh.uniforms, CEL);
/* A cel-shaded material. o: three's own options (vertexColors is on unless said). f, what it does besides:
   edge   inner lines at the corners of parts, at most this many metres wide (the model must come from the kit)
   surf   its map is a drawn surface (paint.js surface())      leaf   its map is a crown's leaves (paint.js leaves())
   chrome polished metal, the sky and the ground in it in bands
   rim    a rim of light, for figures      front   both faces lit as the front      actor  shadowed as one
   ground the land's own bands, by the height of the sun       laid   see-through, lying on the ground */
function celMat(o, f) {
  f = f || {};
  const m = new THREE.MeshToonMaterial(Object.assign({ vertexColors: true }, o || {}));
  m.defines = Object.assign({}, m.defines);
  if (Q.lite) m.defines.CEL_LITE = '';
  if (f.edge) m.defines.CEL_EDGE = f.edge.toFixed(4);
  if (f.surf && m.map) m.defines.CEL_SURF = '';
  if (f.leaf && m.map) m.defines.CEL_LEAF = '';
  if (f.rim) m.defines.CEL_RIM = '';
  if (f.chrome) m.defines.CEL_CHROME = '';
  if (f.front) m.defines.CEL_FRONT = '';
  if (f.actor) m.defines.CEL_ACTOR = '';
  if (f.ground) m.defines.CEL_GROUND = '';
  if (m.transparent) m.defines.CEL_BLEND = '';
  // lying on the ground (a road): leaves the picture's alpha, which says what shines, as it was
  if (f.laid) (m.blending = THREE.CustomBlending), (m.blendSrcAlpha = THREE.ZeroFactor), (m.blendDstAlpha = THREE.OneFactor);
  return patch(m, 'cel', shared);
}
// Each frame: the look's ink and the sun.
function setCel(ink, sunDir) {
  if (ink) CEL.celInk.value.setRGB(ink[0], ink[1], ink[2]);
  if (sunDir) CEL.celSunW.value.copy(sunDir).normalize();
}
// Three's own lit materials (signs, prints) count light in physical units, a third of ours: this makes theirs ours again.
const plainLit = (mat) =>
  patch(mat, 'lit', (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight *= PI;\n#include <opaque_fragment>',
    );
  });
export { CEL, plainLit, celMat, patch, setBands, setCel, fogBandsOn };
