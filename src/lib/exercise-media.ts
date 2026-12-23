// Media & info acuan per gerakan.
//  - wger:      URL foto (2 pose) dari wger.de, lisensi CC BY-SA 3.0 (lihat /kredit)
//  - youtubeId: video demo pendek (dipilih dari hasil pencarian YouTube berdasarkan
//               judul/channel/durasi — utamakan channel "exercise library" yang
//               klipnya singkat & minim narasi). Ganti di sini kalau ada yang meleset.
//  - muscle:    otot utama

export type MuscleRegion =
  | "chest"
  | "shoulders"
  | "triceps"
  | "biceps"
  | "lats"
  | "upper-back"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "core";

export const MUSCLE_LABEL: Record<MuscleRegion, string> = {
  chest: "Chest",
  shoulders: "Shoulders",
  triceps: "Triceps",
  biceps: "Biceps",
  lats: "Lats",
  "upper-back": "Upper back",
  quads: "Quads",
  hamstrings: "Hamstrings",
  glutes: "Glutes",
  calves: "Calves",
  core: "Core",
};

type Entry = { yt: string; muscle: MuscleRegion; wger?: string[] };

const W = "https://wger.de/media/exercise-images";

const DATA: Record<string, Entry> = {
  "Barbell Bench Press": {
    yt: "9_JPTA3ie7k",
    muscle: "chest",
    wger: [`${W}/192/Bench-press-1.png`, `${W}/192/Bench-press-2.png`],
  },
  "Incline Barbell Bench Press": {
    yt: "2jFFCy8JBU8",
    muscle: "chest",
    wger: [
      `${W}/41/Incline-bench-press-1.png`,
      `${W}/41/Incline-bench-press-2.png`,
    ],
  },
  "Incline Dumbbell Press": {
    yt: "sK4Rvug6ufo",
    muscle: "chest",
    wger: [`${W}/16/Incline-press-1.png`, `${W}/16/Incline-press-2.png`],
  },
  "Seated Dumbbell Shoulder Press": {
    yt: "TsduLWuhlFM",
    muscle: "shoulders",
    wger: [
      `${W}/123/dumbbell-shoulder-press-large-1.png`,
      `${W}/123/dumbbell-shoulder-press-large-2.png`,
    ],
  },
  "Dumbbell Lateral Raise": {
    yt: "XPPfnSEATJA",
    muscle: "shoulders",
    wger: [
      `${W}/148/lateral-dumbbell-raises-large-1.png`,
      `${W}/148/lateral-dumbbell-raises-large-2.png`,
    ],
  },
  "Feet-Elevated Push-up": { yt: "yvBlNJCvTOI", muscle: "chest" },
  "Overhead Dumbbell Triceps Extension": {
    yt: "a9oPnZReIRE",
    muscle: "triceps",
  },
  "Bench Dips": { yt: "yvAzWxRsnqU", muscle: "triceps" },
  "Pull-up": {
    yt: "jgFel4wZl3I",
    muscle: "lats",
    wger: [`${W}/475/b0554016-16fd-4dbe-be47-a2a17d16ae0e.jpg`],
  },
  "Band-Assisted / Negative Pull-up": { yt: "B_VkNQS5YLs", muscle: "lats" },
  "Band Lat Pulldown": { yt: "ErDmbtmQrv4", muscle: "lats" },
  "Band Biceps Curl": { yt: "pXS-fSPWpk8", muscle: "biceps" },
  "Barbell Bent-over Row": {
    yt: "Nr6Gu67wf40",
    muscle: "upper-back",
    wger: [
      `${W}/109/Barbell-rear-delt-row-1.png`,
      `${W}/109/Barbell-rear-delt-row-2.png`,
    ],
  },
  "One-arm Dumbbell Row": {
    yt: "ZRSGpBUVcNw",
    muscle: "lats",
    wger: [`${W}/81/a751a438-ae2d-4751-8d61-cef0e9292174.png`],
  },
  "Band Row": {
    yt: "Y3H17rshgZE",
    muscle: "upper-back",
    wger: [
      `${W}/1117/2555c4c3-a84d-47db-b83b-cbf721f12e45.png`,
      `${W}/1117/e74255c0-67a0-4309-b78d-2d79e6ff8c11.png`,
    ],
  },
  "Dumbbell Biceps Curl": { yt: "cBSD6mQIPQk", muscle: "biceps" },
  "Band Face Pull": {
    yt: "toHfpKStJ48",
    muscle: "upper-back",
    wger: [`${W}/1732/d13b9adb-968e-4f73-95e6-b16690bcf616.jpg`],
  },
  "Hanging Knee Raise": { yt: "RD_A-Z15ER4", muscle: "core" },
  "Goblet Squat": {
    yt: "pEGfGwp6IEA",
    muscle: "quads",
    wger: [
      `${W}/203/1c052351-2af0-4227-aeb0-244008e4b0a8.jpeg`,
      `${W}/203/2ab30113-4e08-4d39-9d23-d901ce2c0971.jpeg`,
    ],
  },
  "Barbell Back Squat": {
    yt: "rrJIyZGlK8c",
    muscle: "quads",
    wger: [
      `${W}/1801/60043328-1cfb-4289-9865-aaf64d5aaa28.jpg`,
      `${W}/1801/68720d5e-f422-47ac-81e4-c7b51144d302.jpg`,
    ],
  },
  "Romanian Deadlift": {
    yt: "Cf3CaHui43A",
    muscle: "hamstrings",
    wger: [`${W}/1652/0306c8c0-70cc-45d4-92de-6fa72ceaa834.webp`],
  },
  "Bulgarian Split Squat": {
    yt: "AGvR91bbHy8",
    muscle: "quads",
    wger: [`${W}/1706/0c5243cc-2539-4005-aee0-d3a8c5d3a32c.jfif`],
  },
  "Dumbbell Reverse Lunge": { yt: "xrPteyQLGAo", muscle: "glutes" },
  "Barbell Hip Thrust": { yt: "pF17m_CXfL0", muscle: "glutes" },
  "Standing Calf Raise": {
    yt: "LnWEIjIls-M",
    muscle: "calves",
    wger: [
      `${W}/622/9a429bd0-afd3-4ad0-8043-e9beec901c81.jpeg`,
      `${W}/622/d6d57067-97de-462e-a8bb-15228d730323.jpeg`,
    ],
  },
  Plank: {
    yt: "3QZlgJ40LfU",
    muscle: "core",
    wger: [
      `${W}/458/b7bd9c28-9f1d-4647-bd17-ab6a3adf5770.png`,
      `${W}/458/902e6836-394e-458b-b94e-101d714294e2.png`,
    ],
  },
  "Close-grip Bench Press": { yt: "UYJsFzqdgK4", muscle: "triceps" },
  "Dumbbell Bench Press": { yt: "O7ECGhZj_Hc", muscle: "chest" },
  "Dumbbell Fly": { yt: "Nhvz9EzdJ4U", muscle: "chest" },
  "Push-up": { yt: "WDIpL0pjun0", muscle: "chest" },
  "Deficit Push-up": { yt: "Yj469b23S70", muscle: "chest" },
  "Band Chest Fly": { yt: "UpyX0O740Gg", muscle: "chest" },
  "Barbell Overhead Press": { yt: "ZXpdJOLNoWw", muscle: "shoulders" },
  "Arnold Press": { yt: "pQDrcNoDNVM", muscle: "shoulders" },
  "Band Lateral Raise": { yt: "yfNg5sFndbw", muscle: "shoulders" },
  "Pike Push-up": { yt: "XckEEwa1BPI", muscle: "shoulders" },
  "Dumbbell Rear Delt Fly": { yt: "ttvfGg9d76c", muscle: "shoulders" },
  "Band Pull-apart": { yt: "bYsgk9SrJ48", muscle: "shoulders" },
  "Chin-up": { yt: "e1YSApl-QcM", muscle: "lats" },
  "Pendlay Row": { yt: "cYVkgmPqRMw", muscle: "upper-back" },
  "Chest-supported Dumbbell Row": { yt: "0-DXJiceG-0", muscle: "upper-back" },
  "Inverted Row": { yt: "9fItzuh9Iok", muscle: "upper-back" },
  "Dumbbell Pullover": { yt: "jQjWlIwG4sI", muscle: "lats" },
  "Hammer Curl": { yt: "OPqe0kCxmR8", muscle: "biceps" },
  "Incline Dumbbell Curl": { yt: "FM7725AeXPA", muscle: "biceps" },
  "Barbell Curl": { yt: "N5x5M1x1Gd0", muscle: "biceps" },
  "Dumbbell Skull Crusher": { yt: "ir5PsbniVSc", muscle: "triceps" },
  "Band Triceps Pushdown": { yt: "rdEIMo7EKyA", muscle: "triceps" },
  "Diamond Push-up": { yt: "XtU2VQVuLYs", muscle: "triceps" },
  "Front Squat": { yt: "Q1Ypb8ZNzI4", muscle: "quads" },
  "Dumbbell Walking Lunge": { yt: "eFWCn5iEbTU", muscle: "quads" },
  "Dumbbell Step-up": { yt: "9ZknEYboBOQ", muscle: "quads" },
  "Heels-elevated Goblet Squat": { yt: "GPzRf3sfpbU", muscle: "quads" },
  "Cossack Squat": { yt: "nLNqEQ4B6XI", muscle: "quads" },
  "Single-leg Calf Raise": { yt: "ElcvJ0kjt6c", muscle: "calves" },
  "Conventional Deadlift": { yt: "p2OPUi4xGrM", muscle: "hamstrings" },
  "Dumbbell Romanian Deadlift": { yt: "xAL7lHwj30E", muscle: "hamstrings" },
  "Single-leg Romanian Deadlift": { yt: "GoKjrvJi-Iw", muscle: "hamstrings" },
  "Single-leg Hip Thrust": { yt: "L4nTaesNm0E", muscle: "glutes" },
  "Glute Bridge": { yt: "PhTDzR0TpZs", muscle: "glutes" },
  "Good Morning": { yt: "0Syp9iyINZ4", muscle: "hamstrings" },
  "Band Leg Curl": { yt: "LtTcXXgeRYo", muscle: "hamstrings" },
  "Side Plank": { yt: "kiVFaQAyZAE", muscle: "core" },
  "Hanging Leg Raise": { yt: "_jLskVdzS4o", muscle: "core" },
  "Dead Bug": { yt: "o4GKiEoYClI", muscle: "core" },
  "Ab Wheel / Barbell Rollout": { yt: "3C1TRMJveXo", muscle: "core" },
  "Band Pallof Press": { yt: "HXrLaqNIkTs", muscle: "core" },
  "Dumbbell Farmer Carry": { yt: "8OtwXwrJizk", muscle: "core" },
  "Dumbbell Floor Press": { yt: "T0Y3OBF1bNI", muscle: "chest" },
  "Archer Push-up": { yt: "25t7UBYCMbE", muscle: "chest" },
  "Push Press": { yt: "Hqxjk5Z35SM", muscle: "shoulders" },
  "Z Press": { yt: "UvhxqM6flOw", muscle: "shoulders" },
  "Upright Row": { yt: "jaAV-rD45I0", muscle: "shoulders" },
  "Barbell Shrug": { yt: "larn3Asl6oM", muscle: "upper-back" },
  "Dumbbell Shrug": { yt: "SX1FE0URdv8", muscle: "upper-back" },
  "Seal Row": { yt: "fBgDGkfT8Rc", muscle: "upper-back" },
  "Renegade Row": { yt: "Q28cLuweLv4", muscle: "lats" },
  "Zottman Curl": { yt: "FSGDM9-dZ9w", muscle: "biceps" },
  "Concentration Curl": { yt: "VMbDQ8PZazY", muscle: "biceps" },
  "Reverse Barbell Curl": { yt: "didEQUuieRQ", muscle: "biceps" },
  "Dumbbell Kickback": { yt: "m_UlDFNX4mk", muscle: "triceps" },
  "Tate Press": { yt: "c86r5KVF7Xo", muscle: "triceps" },
  "Zercher Squat": { yt: "eDf49a4Vx5k", muscle: "quads" },
  "Barbell Reverse Lunge": { yt: "sb1GbA4Dp04", muscle: "quads" },
  "Lateral Lunge": { yt: "R8jArZG2J6Q", muscle: "quads" },
  "Wall Sit": { yt: "cWTZ8Am1Ee0", muscle: "quads" },
  "Sumo Deadlift": { yt: "JbY72Him34Q", muscle: "glutes" },
  "Nordic Curl": { yt: "3-4pKUhkzoQ", muscle: "hamstrings" },
  "Hollow Hold": { yt: "0yPin8hSc8o", muscle: "core" },
  "V-up": { yt: "iP2fjvG0g3w", muscle: "core" },
  "Russian Twist": { yt: "IJDOoVyVjhc", muscle: "core" },
  "Suitcase Carry": { yt: "3RKKnZhhelE", muscle: "core" },
  "Burpee": { yt: "CTV6_A56iD8", muscle: "quads" },
  "Mountain Climber": { yt: "CQk4MHY2_Tc", muscle: "core" },
  "Jump Squat": { yt: "BRfxI2Es2lE", muscle: "quads" },
  "Skater Jump": { yt: "Xz27DudBfSs", muscle: "glutes" },
  "High Knees": { yt: "sTvekaq6vOU", muscle: "quads" },
  "Bear Crawl": { yt: "Ee1BQNI6zN4", muscle: "core" },
  "Dumbbell Thruster": { yt: "sLIswEpOHng", muscle: "quads" },
  "Dumbbell Clean & Press": { yt: "8G-jnVP_f2s", muscle: "shoulders" },
  "Man Maker": { yt: "6H6L5g2E64k", muscle: "core" },
  "Barbell Complex": { yt: "LnAox-UZa3M", muscle: "quads" },
  "Incline Dumbbell Fly": { yt: "JSDpq14vCZ8", muscle: "chest" },
  "Wide-grip Push-up": { yt: "UFa702F5WnY", muscle: "chest" },
  "Dumbbell Squeeze Press": { yt: "1iQt5BwSWYg", muscle: "chest" },
  "Band-resisted Push-up": { yt: "Hzhyjhq9tQo", muscle: "chest" },
  "Wide-grip Pull-up": { yt: "IK3sH7wOAWE", muscle: "lats" },
  "Underhand Barbell Row": { yt: "4XTcecic_Fg", muscle: "lats" },
  "Band Straight-arm Pulldown": { yt: "FsLnOFwv9fA", muscle: "lats" },
  "Superman Hold": { yt: "LZoWdePF1NQ", muscle: "upper-back" },
  "Dumbbell Front Raise": { yt: "zkP0MsTcIVU", muscle: "shoulders" },
  "Prone Y Raise": { yt: "w1AWGKubE5U", muscle: "shoulders" },
  "Band External Rotation": { yt: "4fM554Org3o", muscle: "shoulders" },
  "Wall Handstand Hold": { yt: "48gYf1KijKc", muscle: "shoulders" },
  "Barbell Skull Crusher": { yt: "l3rHYPtMUo8", muscle: "triceps" },
  "Cross-body Hammer Curl": { yt: "On2eca-C00E", muscle: "biceps" },
  "Spider Curl": { yt: "ke2shAeQ0O8", muscle: "biceps" },
  "Band Overhead Triceps Extension": { yt: "8-q04odgg4M", muscle: "triceps" },
  "Dumbbell Wrist Curl": { yt: "3VLTzIrnb5g", muscle: "biceps" },
  "Barbell Pause Squat": { yt: "WVe5Q51H5AU", muscle: "quads" },
  "Dumbbell Curtsy Lunge": { yt: "eNBA36Y8MiI", muscle: "quads" },
  "Dumbbell Sumo Squat": { yt: "vBA3vyOxJv0", muscle: "quads" },
  "Assisted Pistol Squat": { yt: "tiA23NSUm7A", muscle: "quads" },
  "Seated Dumbbell Calf Raise": { yt: "fFWpWJy8ybU", muscle: "calves" },
  "Barbell Walking Lunge": { yt: "hm3zBA8_Iak", muscle: "quads" },
  "Barbell Glute Bridge": { yt: "DQv1IMQDbE4", muscle: "glutes" },
  "Band Pull-through": { yt: "Ws528CbmhfU", muscle: "glutes" },
  "Band Lateral Walk": { yt: "PhNkkOieB-8", muscle: "glutes" },
  "Band Glute Kickback": { yt: "O4r7C5CxMw8", muscle: "glutes" },
  "Frog Pump": { yt: "wklI-e2WpFQ", muscle: "glutes" },
  "Bicycle Crunch": { yt: "VaL7XWK3MVE", muscle: "core" },
  "Reverse Crunch": { yt: "XY8KzdDcMFg", muscle: "core" },
  "Bird Dog": { yt: "k2azbhhuKuM", muscle: "core" },
  "Flutter Kicks": { yt: "bfMYh_-o8qA", muscle: "core" },
  "Toes-to-bar": { yt: "MGpuMCgaroo", muscle: "core" },
  "Copenhagen Plank": { yt: "aDsaGBnvDQo", muscle: "core" },
  "Plank Shoulder Tap": { yt: "8rgurWd-PB8", muscle: "core" },
  "Jumping Lunge": { yt: "O-rntsAALBo", muscle: "quads" },
  "Jumping Jack": { yt: "uLVt6u15L98", muscle: "calves" },
  "Dumbbell Snatch": { yt: "xA_DpewzL7c", muscle: "shoulders" },
  "Dumbbell Swing": { yt: "7J52EDveINc", muscle: "glutes" },
  "Devil Press": { yt: "zlqEtAUds-I", muscle: "shoulders" },
};

export type ExerciseMedia = {
  youtubeEmbed: string | null;
  thumb: string | null;
  wger: string[];
  muscle: MuscleRegion;
};

export function mediaFor(name: string): ExerciseMedia {
  const e = DATA[name];
  return {
    youtubeEmbed: e?.yt
      ? `https://www.youtube-nocookie.com/embed/${e.yt}?rel=0&modestbranding=1&playsinline=1&autoplay=1`
      : null,
    thumb: e?.yt ? `https://i.ytimg.com/vi/${e.yt}/mqdefault.jpg` : null,
    wger: e?.wger ?? [],
    muscle: e?.muscle ?? "core",
  };
}

export const WGER_CREDITED = Object.entries(DATA)
  .filter(([, e]) => e.wger?.length)
  .map(([n]) => n);
