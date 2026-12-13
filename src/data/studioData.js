export const NAV_ITEMS = [
  { id: 'hero', index: '01', label: 'Home' },
  { id: 'lab', index: '02', label: '3D Lab' },
  { id: 'projects', index: '03', label: 'Projects' },
  { id: 'expertise', index: '04', label: 'Expertise' },
  { id: 'contact', index: '05', label: 'Contact' }
];

export const CHAPTERS = [
  { id: 0, code: '01 // AWAKEN', title: 'UNIT M-01' },
  { id: 1, code: '02 // TELEMETRY', title: 'NEURAL SYNC' },
  { id: 2, code: '03 // SYNTHESIS', title: 'CITY GRID' },
  { id: 3, code: '04 // DESCENT', title: 'KINETIC DROP' },
  { id: 4, code: '05 // IMPACT', title: 'WE BUILD REAL' }
];

export const SHADER_MODES = [
  { id: 'metallic', code: '01', label: 'GOLD / CHROME', desc: 'Studio PBR reflections + emissive core' },
  { id: 'dither', code: '02', label: 'BAYER 8x8', desc: 'Real-time ordered halftone dot matrix' },
  { id: 'iridescent', code: '03', label: 'IRIDESCENT', desc: 'Chromatic Fresnel dispersion shader' },
  { id: 'wireframe', code: '04', label: 'TELEMETRY WIRE', desc: 'Architectural edge & scanline pass' }
];

export const ANIM_CLIPS = [
  { id: 'power_on', label: 'POWER ON', duration: '2.67s' },
  { id: 'build', label: 'BUILD', duration: '7.33s' },
  { id: 'descent', label: 'DESCENT', duration: '4.40s' },
  { id: 'idle', label: 'IDLE LOOP', duration: '1.83s' }
];

export const PROJECTS = [
  {
    id: 'sentinel-protocol',
    title: 'Sentinel Protocol',
    year: '2026',
    tags: 'Real-Time 3D / Custom Shaders / Interactive Film',
    accent: '#7fffff',
    palette: ['#050607', '#feff00', '#7fffff'],
    pattern: 'orbital',
    summary: 'Browser-native mecha rigging with meshopt compression, Bayer dithering, and scroll choreography.',
    deliverables: ['Three.js r171 Engine', 'GLSL Bayer 8x8 Pass', 'Bone-Tracked HUD']
  },
  {
    id: 'hyperion-arcade',
    title: 'Hyperion Arcade',
    year: '2025',
    tags: 'Exhibition Experience / Physical Computing / 3D',
    accent: '#7f3aef',
    palette: ['#08060f', '#7f3aef', '#feff00'],
    pattern: 'grid',
    summary: 'Large-format trade-show installation turning heavy industrial robotics into a tactile multiplayer arena.',
    deliverables: ['60fps WebGL Kiosk', 'Custom Controller Bridge', 'Spatial Sound']
  },
  {
    id: 'digiart-vault',
    title: 'Digiart: Ceramic Vault',
    year: '2025',
    tags: 'Museum Touch Table / Photogrammetry / Accessible 3D',
    accent: '#a9ff00',
    palette: ['#070b06', '#a9ff00', '#ffffff'],
    pattern: 'rings',
    summary: 'Five interactive chapters and procedural minigames letting visitors inspect fragile artifacts in real time.',
    deliverables: ['Touch Table UI', 'PBR Artifact Pipeline', 'Multi-Chapter Story']
  },
  {
    id: 'aquatar-ai',
    title: 'Aquatar Live',
    year: 'ongoing',
    tags: 'AI Character Agent / Real-Time Animation / WebGPU',
    accent: '#5372ff',
    palette: ['#050814', '#5372ff', '#7fffff'],
    pattern: 'waves',
    summary: 'Autonomous virtual characters driven by live intent translation and procedural inverse kinematics.',
    deliverables: ['Behavior State Tree', 'Voice-to-Action Rig', 'Fluid Caustics']
  },
  {
    id: 'void-runner',
    title: 'Become This Way',
    year: '2024',
    tags: 'Original IP / Character Direction / Narrative 3D',
    accent: '#feff00',
    palette: ['#0a0a06', '#feff00', '#ff9d2e'],
    pattern: 'shards',
    summary: 'An interactive fable where a domestic automaton chooses its own silhouette across shifting camera acts.',
    deliverables: ['Storyboarding', 'Blendshape System', 'Dynamic Lighting']
  },
  {
    id: 'playstorming-os',
    title: 'Playstorming OS',
    year: 'ongoing',
    tags: 'Multiplayer Platform / Data Visualization / Gamification',
    accent: '#7fffff',
    palette: ['#050a0c', '#7fffff', '#7f3aef'],
    pattern: 'nodes',
    summary: 'Collaborative spatial workshops transforming qualitative research into live, measurable play sessions.',
    deliverables: ['WebSocket Sync', 'Live Telemetry Canvas', 'Modular Sessions']
  }
];

export const EXPERTISE_PILLARS = [
  {
    id: 'creativity',
    interact: 'INTERACT 01',
    title: 'CREATIVITY',
    color: '#7fffff',
    bone: 'Head_Jt',
    camOffset: { yaw: -0.45, y: 1.55, z: 4.4 },
    copy: 'Concepts engineered to surprise at frame one — fusing editorial art direction with kinetic 3D storytelling.'
  },
  {
    id: 'craft',
    interact: 'INTERACT 02',
    title: 'CRAFT',
    color: '#7f3aef',
    bone: 'Left_Shoulder_Jt',
    camOffset: { yaw: 0.65, y: 1.25, z: 4.8 },
    copy: 'Every chamfer, micro-transition, shader pass, and animation blend tuned for tactile precision.'
  },
  {
    id: 'technology',
    interact: 'INTERACT 03',
    title: 'TECHNOLOGY',
    color: '#a9ff00',
    bone: 'Wrist_Jt',
    camOffset: { yaw: -0.9, y: 0.9, z: 5.0 },
    copy: 'Meshopt GLB pipelines, custom GLSL Bayer dithering, and 60fps WebGL scenes built for real devices.'
  },
  {
    id: 'strategy',
    interact: 'INTERACT 04',
    title: 'STRATEGY',
    color: '#5372ff',
    bone: 'Spine_3_Jt',
    camOffset: { yaw: 0.2, y: 1.1, z: 5.4 },
    copy: 'Clear narrative pacing that turns complex technical products into memorable interactive journeys.'
  },
  {
    id: 'innovation',
    interact: 'INTERACT 05',
    title: 'INNOVATION',
    color: '#7f3aef',
    bone: 'Right_Elbow_Jt',
    camOffset: { yaw: -1.15, y: 1.15, z: 4.6 },
    copy: 'Experimental R&D across real-time graphics, spatial interfaces, and autonomous digital characters.'
  },
  {
    id: 'delivery',
    interact: 'INTERACT 06',
    title: 'DELIVERY',
    color: '#7fffff',
    bone: 'Hips_Jt',
    camOffset: { yaw: 0.35, y: 0.85, z: 6.2 },
    copy: 'Production-hardened builds, responsive fallbacks, and accessible controls from prototype to launch.'
  }
];
