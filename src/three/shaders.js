import * as THREE from 'three';

const BAYER_GLSL = /* glsl */ `
float bayer8x8(vec2 pos) {
  int x = int(mod(pos.x, 8.0));
  int y = int(mod(pos.y, 8.0));
  int idx = x + y * 8;
  // 8x8 Bayer matrix normalized [0..1]
  float m[64];
  m[0]=0.0;  m[1]=48.0; m[2]=12.0; m[3]=60.0; m[4]=3.0;  m[5]=51.0; m[6]=15.0; m[7]=63.0;
  m[8]=32.0; m[9]=16.0; m[10]=44.0;m[11]=28.0;m[12]=35.0;m[13]=19.0;m[14]=47.0;m[15]=31.0;
  m[16]=8.0; m[17]=56.0;m[18]=4.0; m[19]=52.0;m[20]=11.0;m[21]=59.0;m[22]=7.0; m[23]=55.0;
  m[24]=40.0;m[25]=24.0;m[26]=36.0;m[27]=20.0;m[28]=43.0;m[29]=27.0;m[30]=39.0;m[31]=23.0;
  m[32]=2.0; m[33]=50.0;m[34]=14.0;m[35]=62.0;m[36]=1.0; m[37]=49.0;m[38]=13.0;m[39]=61.0;
  m[40]=34.0;m[41]=18.0;m[42]=46.0;m[43]=30.0;m[44]=33.0;m[45]=17.0;m[46]=45.0;m[47]=29.0;
  m[48]=10.0;m[49]=58.0;m[50]=6.0; m[51]=54.0;m[52]=9.0; m[53]=57.0;m[54]=5.0; m[55]=53.0;
  m[56]=42.0;m[57]=26.0;m[58]=38.0;m[59]=22.0;m[60]=41.0;m[61]=25.0;m[62]=37.0;m[63]=21.0;
  for (int i = 0; i < 64; i++) {
    if (i == idx) return (m[i] + 0.5) / 64.0;
  }
  return 0.5;
}
`;

export function createDitherBackdropMaterial() {
  return new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uMood: { value: 0 } // 0 = Hero Olive/Yellow, 1 = City Iridescent, 2 = Expertise Mono
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uPointer;
      uniform float uScroll;
      uniform float uMood;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      ${BAYER_GLSL}

      void main() {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 uv = (vUv - 0.5) * aspect + 0.5;
        vec2 p = uv * 2.4 + vec2(uTime * 0.04, -uScroll * 0.8) + uPointer * 0.14;

        float q = fbm(p);
        float r = fbm(p + vec2(q * 1.6, -q * 1.2) + uTime * 0.03);
        float lum = clamp(r * 1.15 - length(vUv - 0.5) * 0.52, 0.0, 1.0);

        float cell = bayer8x8(floor(gl_FragCoord.xy / 3.0));
        float dithered = step(cell, lum * 0.92);

        vec3 baseBg = vec3(0.02, 0.024, 0.028);
        vec3 heroDot = mix(vec3(0.14, 0.15, 0.01), vec3(0.56, 0.57, 0.02), lum);
        vec3 cityDot = mix(vec3(0.05, 0.12, 0.22), vec3(0.50, 0.23, 0.94), q);
        cityDot = mix(cityDot, vec3(0.50, 1.0, 1.0), smoothstep(0.62, 0.9, r));
        vec3 monoDot = mix(vec3(0.09, 0.10, 0.11), vec3(0.32, 0.34, 0.36), lum);

        float wCity = smoothstep(0.0, 1.0, uMood) * (1.0 - smoothstep(1.0, 2.0, uMood));
        float wMono = smoothstep(1.0, 2.0, uMood);
        float wHero = max(0.0, 1.0 - wCity - wMono);

        vec3 dotCol = heroDot * wHero + cityDot * wCity + monoDot * wMono;
        vec3 col = mix(baseBg, dotCol, dithered * 0.72);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

export function createSharedMechaUniforms() {
  return {
    uTime: { value: 0 },
    uDither: { value: 0 },
    uIridescent: { value: 0 },
    uWire: { value: 0 }
  };
}

export function enhanceMechaMaterial(mat, uniforms) {
  if (!mat || mat.userData._enhanced) return;
  mat.userData._enhanced = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uDither = uniforms.uDither;
    shader.uniforms.uIridescent = uniforms.uIridescent;
    shader.uniforms.uWire = uniforms.uWire;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vWorldPosCustom;
        `
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vWorldPosCustom = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vWorldPosCustom;
        uniform float uTime;
        uniform float uDither;
        uniform float uIridescent;
        uniform float uWire;
        ${BAYER_GLSL}
        `
      )
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        #include <opaque_fragment>
        // Iridescent Fresnel chromatic dispersion
        if (uIridescent > 0.001) {
          vec3 vDir = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(normalize(normal), vDir)), 0.0, 1.0), 2.2);
          float phase = fres * 5.2 + vWorldPosCustom.y * 1.4 - uTime * 1.8;
          vec3 rainbow = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.55 + rainbow * (0.45 + fres * 1.35), uIridescent);
        }

        // Telemetry wireframe scanline pass
        if (uWire > 0.001) {
          float scan = smoothstep(0.86, 0.99, sin(vWorldPosCustom.y * 42.0 - uTime * 6.0) * 0.5 + 0.5);
          float grid = step(0.92, fract(vWorldPosCustom.x * 8.0)) + step(0.92, fract(vWorldPosCustom.z * 8.0));
          vec3 wireCol = mix(vec3(0.04, 0.06, 0.08), vec3(0.50, 1.0, 1.0), clamp(scan + grid * 0.5, 0.0, 1.0));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, wireCol, uWire * 0.88);
        }

        // Real-time Bayer 8x8 halftone monochrome pass
        if (uDither > 0.001) {
          float luma = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
          float boosted = clamp(pow(luma * 1.35, 0.85), 0.0, 1.0);
          float thresh = bayer8x8(floor(gl_FragCoord.xy / 2.2));
          float dotMask = step(thresh, boosted);
          vec3 halftone = mix(vec3(0.03, 0.035, 0.04), vec3(0.92, 0.95, 0.98), dotMask);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, halftone, uDither);
        }
        `
      );
  };
  mat.needsUpdate = true;
}
