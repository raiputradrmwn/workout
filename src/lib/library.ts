// Pustaka gerakan — sumber kebenaran untuk semua program.
// Hanya alat yang ada di rumah: barbell, dumbbell (sampai 14 kg), bench (bisa incline),
// resistance band dengan pegangan, pull-up stand, treadmill. Tanpa mesin / kabel.
//
import { EXTRA } from "@/lib/library-extra";

// Baris Exercise di database dibuat otomatis (upsert per nama) saat gerakan
// pertama kali dipakai oleh sebuah program atau sebagai pengganti.

export type Category = "PUSH" | "PULL" | "LEGS" | "CORE" | "COND";
export type Equipment = "barbell" | "dumbbell" | "band" | "bodyweight" | "pullup";
export type Group =
  | "dada"
  | "punggung"
  | "bahu"
  | "lengan"
  | "kaki"
  | "posterior"
  | "core"
  | "kondisi";

export type LibraryExercise = {
  name: string;
  category: Category;
  group: Group;
  equipment: Equipment;
  muscles: string;
  /** Langkah eksekusi, urut. */
  cues: string[];
  /** Kesalahan yang paling sering. */
  avoid?: string;
  /** Gerakan compound berat — progresi beban lebih agresif, istirahat lebih lama. */
  compound?: boolean;
};

export const GROUP_LABEL: Record<Group, string> = {
  dada: "Chest",
  punggung: "Back",
  bahu: "Shoulders",
  lengan: "Arms",
  kaki: "Quads & calves",
  posterior: "Glutes & hamstrings",
  core: "Core",
  kondisi: "Conditioning",
};

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barbell: "Barbell",
  dumbbell: "Dumbbell",
  band: "Band",
  bodyweight: "Bodyweight",
  pullup: "Pull-up bar",
};

/** Alat tanpa beban yang bisa dicatat (reps saja). */
export const NO_WEIGHT: ReadonlySet<string> = new Set(["band", "bodyweight", "pullup"]);

const BASE: LibraryExercise[] = [
  // ---------------------------------------------------------------- DADA
  {
    name: "Barbell Bench Press",
    category: "PUSH",
    group: "dada",
    equipment: "barbell",
    compound: true,
    muscles: "Chest, triceps, front delts",
    cues: [
      "Eyes directly under the bar, feet planted hard.",
      "Pull your shoulder blades back and down, and pin them to the bench.",
      "Lower the bar to nipple height with elbows about 45 degrees from your body.",
      "Touch lightly, then press up and slightly back until your arms are straight.",
    ],
    avoid: "Bouncing the bar off your chest or lifting your hips off the bench.",
  },
  {
    name: "Incline Barbell Bench Press",
    category: "PUSH",
    group: "dada",
    equipment: "barbell",
    compound: true,
    muscles: "Upper chest, front delts, triceps",
    cues: [
      "Set the bench to about 30 degrees, no steeper.",
      "Lock your shoulder blades as in a flat bench press.",
      "Bring the bar to your upper chest, just below the collarbones.",
      "Press straight up without over-arching your lower back.",
    ],
  },
  {
    name: "Close-grip Bench Press",
    category: "PUSH",
    group: "dada",
    equipment: "barbell",
    compound: true,
    muscles: "Triceps, chest, front delts",
    cues: [
      "Grip at shoulder width, not hands touching.",
      "Keep your elbows close to your body on the way down.",
      "Lower to your lower chest and press with your triceps.",
    ],
    avoid: "Gripping so narrow that your wrists bend.",
  },
  {
    name: "Dumbbell Bench Press",
    category: "PUSH",
    group: "dada",
    equipment: "dumbbell",
    muscles: "Chest, triceps, front delts",
    cues: [
      "Lie back with the dumbbells over your chest, palms facing your feet.",
      "Lower until the dumbbells are level with your chest and you feel a stretch.",
      "Press up and slightly inward without banging them together.",
    ],
  },
  {
    name: "Incline Dumbbell Press",
    category: "PUSH",
    group: "dada",
    equipment: "dumbbell",
    muscles: "Upper chest, front delts",
    cues: [
      "Bench at 30 degrees, dumbbells beside your upper chest.",
      "Keep your elbows slightly below shoulder level.",
      "Press up, then take 2-3 seconds on the way down.",
    ],
  },
  {
    name: "Dumbbell Fly",
    category: "PUSH",
    group: "dada",
    equipment: "dumbbell",
    muscles: "Chest",
    cues: [
      "Keep a slight bend in your elbows and hold that angle.",
      "Open your arms wide until your chest is stretched.",
      "Close by squeezing your chest, not by bending your elbows.",
    ],
    avoid: "Going so deep that the front of your shoulders hurts.",
  },
  {
    name: "Push-up",
    category: "PUSH",
    group: "dada",
    equipment: "bodyweight",
    muscles: "Chest, triceps, core",
    cues: [
      "Hands slightly wider than your shoulders, body straight from head to heels.",
      "Lower until your chest almost touches the floor, elbows at 45 degrees.",
      "Push the floor away and keep your abs and glutes tight.",
    ],
  },
  {
    name: "Feet-Elevated Push-up",
    category: "PUSH",
    group: "dada",
    equipment: "bodyweight",
    muscles: "Upper chest, triceps, core",
    cues: [
      "Feet on the bench, hands on the floor.",
      "Keep your body straight and don't let your hips sag.",
      "Lower your chest almost to the floor, then press all the way up.",
    ],
  },
  {
    name: "Deficit Push-up",
    category: "PUSH",
    group: "dada",
    equipment: "bodyweight",
    muscles: "Chest, triceps",
    cues: [
      "Put your hands on two dumbbells or plates so your chest can travel deeper.",
      "Lower for 3 seconds until your chest is below your hands.",
      "Press up without bouncing.",
    ],
  },
  {
    name: "Band Chest Fly",
    category: "PUSH",
    group: "dada",
    equipment: "band",
    muscles: "Chest",
    cues: [
      "Anchor the band at chest height behind you.",
      "Step one foot forward with a slight bend in your elbows.",
      "Bring your hands together in front of your chest, hold 1 second, return slowly.",
    ],
  },

  // ---------------------------------------------------------------- BAHU
  {
    name: "Barbell Overhead Press",
    category: "PUSH",
    group: "bahu",
    equipment: "barbell",
    compound: true,
    muscles: "Shoulders, triceps, upper chest",
    cues: [
      "Stand with the bar on your front shoulders, grip just outside shoulder width.",
      "Squeeze your glutes and abs so your lower back doesn't arch.",
      "Press straight up, moving your head back slightly to let the bar pass.",
      "At the top, bring your head through so the bar is over mid-foot.",
    ],
    avoid: "Leaning back to help the press.",
  },
  {
    name: "Seated Dumbbell Shoulder Press",
    category: "PUSH",
    group: "bahu",
    equipment: "dumbbell",
    muscles: "Shoulders, triceps",
    cues: [
      "Sit tall against an upright bench.",
      "Keep your elbows slightly in front of your body, not straight out to the sides.",
      "Press up without slamming into lockout.",
    ],
  },
  {
    name: "Arnold Press",
    category: "PUSH",
    group: "bahu",
    equipment: "dumbbell",
    muscles: "Front and side delts, triceps",
    cues: [
      "Start with the dumbbells in front of your face, palms toward you.",
      "Rotate your palms outward as you press.",
      "Reverse the rotation on the way down, slow and controlled.",
    ],
  },
  {
    name: "Dumbbell Lateral Raise",
    category: "PUSH",
    group: "bahu",
    equipment: "dumbbell",
    muscles: "Side delts",
    cues: [
      "Lean forward slightly with a soft bend in your elbows.",
      "Lead with your elbows and raise to shoulder height.",
      "Take 2 seconds down and don't swing.",
    ],
    avoid: "Shrugging toward your ears, which lets your traps take over.",
  },
  {
    name: "Band Lateral Raise",
    category: "PUSH",
    group: "bahu",
    equipment: "band",
    muscles: "Side delts",
    cues: [
      "Stand on the band with the opposite foot, handle at your side.",
      "Raise out to the side to shoulder height.",
      "The top is the hardest part, so hold it for 1 second.",
    ],
  },
  {
    name: "Pike Push-up",
    category: "PUSH",
    group: "bahu",
    equipment: "bodyweight",
    muscles: "Shoulders, triceps",
    cues: [
      "Make an upside-down V, hips high, hands shoulder-width.",
      "Lower your head in front of your hands to form a triangle.",
      "Press up. Put your feet on the bench to make it harder.",
    ],
  },
  {
    name: "Dumbbell Rear Delt Fly",
    category: "PULL",
    group: "bahu",
    equipment: "dumbbell",
    muscles: "Rear delts, upper back",
    cues: [
      "Bend over until your torso is almost parallel to the floor, back neutral.",
      "Raise the dumbbells out to the sides with a slight elbow bend.",
      "Focus on your rear delts, not on squeezing your shoulder blades.",
    ],
  },
  {
    name: "Band Face Pull",
    category: "PULL",
    group: "bahu",
    equipment: "band",
    muscles: "Rear delts, upper back, rotator cuff",
    cues: [
      "Anchor the band at face height.",
      "Pull toward your forehead with high elbows.",
      "Rotate your hands outward at the end and hold 1 second.",
    ],
  },
  {
    name: "Band Pull-apart",
    category: "PULL",
    group: "bahu",
    equipment: "band",
    muscles: "Rear delts, mid-back",
    cues: [
      "Hold the band in front of your chest with straight arms.",
      "Pull it apart until it touches your chest.",
      "Return slowly and don't let the band snap back.",
    ],
  },

  // ---------------------------------------------------------------- PUNGGUNG
  {
    name: "Pull-up",
    category: "PULL",
    group: "punggung",
    equipment: "pullup",
    compound: true,
    muscles: "Lats, upper back, biceps",
    cues: [
      "Overhand grip just outside shoulder width, starting from a full hang.",
      "Pull your shoulder blades down before you bend your elbows.",
      "Drive your chest toward the bar until your chin clears it.",
      "Lower slowly until your arms are straight.",
    ],
    avoid: "Kipping and half reps.",
  },
  {
    name: "Chin-up",
    category: "PULL",
    group: "punggung",
    equipment: "pullup",
    compound: true,
    muscles: "Lats, biceps",
    cues: [
      "Underhand grip at shoulder width.",
      "Pull your elbows toward your hips, chest to the bar.",
      "Lower under control until your arms are fully straight.",
    ],
  },
  {
    name: "Band-Assisted / Negative Pull-up",
    category: "PULL",
    group: "punggung",
    equipment: "pullup",
    muscles: "Lats, biceps",
    cues: [
      "Assisted: loop the band over the bar and rest a foot or knee in it.",
      "Negative: jump to the top, then lower for 3-5 seconds.",
      "Use less help every time you reach your target reps.",
    ],
  },
  {
    name: "Band Lat Pulldown",
    category: "PULL",
    group: "punggung",
    equipment: "band",
    muscles: "Lats, upper back, biceps",
    cues: [
      "Anchor the band high on the pull-up stand and half-kneel.",
      "Pull the handles to your shoulders, elbows down and back.",
      "Squeeze your lats at the bottom and return slowly.",
    ],
  },
  {
    name: "Barbell Bent-over Row",
    category: "PULL",
    group: "punggung",
    equipment: "barbell",
    compound: true,
    muscles: "Mid-back, lats, rear delts",
    cues: [
      "Hinge until your torso is around 45 degrees, back neutral.",
      "Pull the bar to your lower stomach with your elbows back.",
      "Squeeze at the top and lower without jerking.",
    ],
    avoid: "Bobbing your torso up and down to help the pull.",
  },
  {
    name: "Pendlay Row",
    category: "PULL",
    group: "punggung",
    equipment: "barbell",
    compound: true,
    muscles: "Upper back, lats",
    cues: [
      "Torso almost parallel to the floor, bar starting on the floor every rep.",
      "Pull explosively to your lower chest.",
      "Return the bar to the floor, reset your breath and repeat.",
    ],
  },
  {
    name: "One-arm Dumbbell Row",
    category: "PULL",
    group: "punggung",
    equipment: "dumbbell",
    muscles: "Lats, mid-back",
    cues: [
      "One hand and knee on the bench, back flat.",
      "Pull your elbow toward your hip, not straight up.",
      "Keep your shoulders square and lower until your lat is stretched.",
    ],
  },
  {
    name: "Chest-supported Dumbbell Row",
    category: "PULL",
    group: "punggung",
    equipment: "dumbbell",
    muscles: "Mid-back, rear delts",
    cues: [
      "Lie face down on an incline bench, chest against the pad.",
      "Row both dumbbells toward your waist.",
      "Hold 1 second at the top. The bench removes any momentum.",
    ],
  },
  {
    name: "Band Row",
    category: "PULL",
    group: "punggung",
    equipment: "band",
    muscles: "Mid-back, rear delts",
    cues: [
      "Anchor the band at chest height on the pull-up stand.",
      "Pull the handles to your stomach, elbows close.",
      "Squeeze your shoulder blades and return slowly.",
    ],
  },
  {
    name: "Inverted Row",
    category: "PULL",
    group: "punggung",
    equipment: "barbell",
    muscles: "Upper back, lats, biceps",
    cues: [
      "Set the bar low and hang underneath it.",
      "Keep your body straight as a board, heels on the floor.",
      "Pull your chest to the bar and lower until your arms are straight.",
    ],
  },
  {
    name: "Dumbbell Pullover",
    category: "PULL",
    group: "punggung",
    equipment: "dumbbell",
    muscles: "Lats, chest",
    cues: [
      "Lie on the bench holding one dumbbell over your chest with both hands.",
      "Lower it behind your head with a slight elbow bend.",
      "Pull it back over your chest with your lats.",
    ],
  },

  // ---------------------------------------------------------------- LENGAN
  {
    name: "Dumbbell Biceps Curl",
    category: "PULL",
    group: "lengan",
    equipment: "dumbbell",
    muscles: "Biceps",
    cues: [
      "Keep your elbows still at your sides.",
      "Curl while turning your palms up.",
      "Take 2 seconds down and don't swing.",
    ],
  },
  {
    name: "Hammer Curl",
    category: "PULL",
    group: "lengan",
    equipment: "dumbbell",
    muscles: "Brachialis, forearms, biceps",
    cues: [
      "Keep your palms facing each other throughout.",
      "Elbows still, curl to shoulder height.",
      "Lower under control.",
    ],
  },
  {
    name: "Incline Dumbbell Curl",
    category: "PULL",
    group: "lengan",
    equipment: "dumbbell",
    muscles: "Biceps (long head)",
    cues: [
      "Sit back on a 45-60 degree incline with your arms hanging.",
      "Curl without letting your elbows drift forward.",
      "The stretch at the bottom is the point, so go all the way down.",
    ],
  },
  {
    name: "Barbell Curl",
    category: "PULL",
    group: "lengan",
    equipment: "barbell",
    muscles: "Biceps",
    cues: [
      "Underhand grip at shoulder width.",
      "Elbows at your sides, curl to your chest.",
      "Lower all the way without swinging your hips.",
    ],
  },
  {
    name: "Band Biceps Curl",
    category: "PULL",
    group: "lengan",
    equipment: "band",
    muscles: "Biceps",
    cues: [
      "Stand on the band with feet shoulder-width apart.",
      "Curl the handles to your shoulders and hold 1 second.",
      "Take 2 seconds down.",
    ],
  },
  {
    name: "Overhead Dumbbell Triceps Extension",
    category: "PUSH",
    group: "lengan",
    equipment: "dumbbell",
    muscles: "Triceps (long head)",
    cues: [
      "Hold one dumbbell overhead with both hands.",
      "Point your elbows forward and keep them narrow.",
      "Lower behind your head, then straighten fully.",
    ],
  },
  {
    name: "Dumbbell Skull Crusher",
    category: "PUSH",
    group: "lengan",
    equipment: "dumbbell",
    muscles: "Triceps",
    cues: [
      "Lie on the bench with the dumbbells straight above your shoulders.",
      "Bend only at the elbows and lower beside your head.",
      "Straighten again without moving your upper arms.",
    ],
  },
  {
    name: "Band Triceps Pushdown",
    category: "PUSH",
    group: "lengan",
    equipment: "band",
    muscles: "Triceps",
    cues: [
      "Anchor the band high on the pull-up stand.",
      "Pin your elbows to your sides.",
      "Push down until straight, hold, return slowly.",
    ],
  },
  {
    name: "Bench Dips",
    category: "PUSH",
    group: "lengan",
    equipment: "bodyweight",
    muscles: "Triceps, lower chest",
    cues: [
      "Palms on the edge of the bench, fingers forward.",
      "Bend your knees to make it easier, straighten your legs to make it harder.",
      "Lower until your elbows reach 90 degrees and don't let them flare.",
    ],
  },
  {
    name: "Diamond Push-up",
    category: "PUSH",
    group: "lengan",
    equipment: "bodyweight",
    muscles: "Triceps, chest",
    cues: [
      "Form a triangle with your thumbs and index fingers under your chest.",
      "Keep your elbows along your body as you lower.",
      "Press all the way up.",
    ],
  },

  // ---------------------------------------------------------------- KAKI (quad)
  {
    name: "Barbell Back Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "barbell",
    compound: true,
    muscles: "Quads, glutes, hamstrings",
    cues: [
      "Bar on your upper traps, tight grip, elbows down.",
      "Breathe into your belly and brace.",
      "Sit down between your legs with knees tracking over your toes.",
      "Go at least to parallel, then drive up through mid-foot.",
    ],
    avoid: "Knees caving in and heels lifting.",
  },
  {
    name: "Front Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "barbell",
    compound: true,
    muscles: "Quads, upper back, core",
    cues: [
      "Bar on your front shoulders, elbows high.",
      "Keep your torso as upright as you can.",
      "Squat deep and keep your elbows up as you drive out.",
    ],
  },
  {
    name: "Goblet Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads, glutes, core",
    cues: [
      "Hold one dumbbell vertically against your chest.",
      "Lower until your elbows touch the inside of your knees.",
      "Chest up, heels down, stand all the way up.",
    ],
  },
  {
    name: "Bulgarian Split Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads, glutes",
    cues: [
      "Top of your back foot on the bench, front foot far enough forward.",
      "Drop straight down with your weight on the front leg.",
      "Lean forward a little for more glutes, stay upright for more quads.",
    ],
  },
  {
    name: "Dumbbell Reverse Lunge",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads, glutes",
    cues: [
      "Step back until your back knee almost touches the floor.",
      "Stay upright with your weight on the front leg.",
      "Push back up through your front heel.",
    ],
  },
  {
    name: "Dumbbell Walking Lunge",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads, glutes",
    cues: [
      "Take a long step and lower until your back knee almost touches the floor.",
      "Drive off the front leg straight into the next step.",
      "Count reps per leg.",
    ],
  },
  {
    name: "Dumbbell Step-up",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads, glutes",
    cues: [
      "Put your whole foot on the bench.",
      "Rise with the top leg instead of pushing off the floor.",
      "Lower slowly and switch legs after the set.",
    ],
  },
  {
    name: "Heels-elevated Goblet Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Quads",
    cues: [
      "Raise your heels 2-3 cm on a plate or board.",
      "Squat as deep as you can, letting your knees pass your toes.",
      "Take 3 seconds down to make up for the light weight.",
    ],
  },
  {
    name: "Cossack Squat",
    category: "LEGS",
    group: "kaki",
    equipment: "bodyweight",
    muscles: "Adductors, quads, glutes",
    cues: [
      "Take a very wide stance with toes slightly out.",
      "Sit to one side with the other leg straight, toes up.",
      "Shift to the other side, staying low or standing up first.",
    ],
  },
  {
    name: "Standing Calf Raise",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Calves",
    cues: [
      "Balls of your feet on a step, heels hanging off.",
      "Rise as high as you can and hold 1 second.",
      "Lower slowly to a full stretch.",
    ],
  },
  {
    name: "Single-leg Calf Raise",
    category: "LEGS",
    group: "kaki",
    equipment: "dumbbell",
    muscles: "Calves",
    cues: [
      "One foot on the step, one hand holding on for balance.",
      "Hold the dumbbell on the working side.",
      "Use the full range and pause 2 seconds at the bottom.",
    ],
  },

  // ---------------------------------------------------------------- POSTERIOR
  {
    name: "Conventional Deadlift",
    category: "LEGS",
    group: "posterior",
    equipment: "barbell",
    compound: true,
    muscles: "Hamstrings, glutes, lower back, upper back",
    cues: [
      "Bar over mid-foot, feet hip-width.",
      "Grip the bar, shins touching it, back flat.",
      "Pull the slack out of the bar, then push the floor away.",
      "Keep the bar against your legs and lock out with your glutes.",
    ],
    avoid: "Rounding your back or letting the bar drift away.",
  },
  {
    name: "Romanian Deadlift",
    category: "LEGS",
    group: "posterior",
    equipment: "barbell",
    compound: true,
    muscles: "Hamstrings, glutes, lower back",
    cues: [
      "Start standing with a slight knee bend and hold that angle.",
      "Push your hips back and slide the bar down your thighs.",
      "Lower until your hamstrings are stretched, usually just below the knee.",
      "Drive your hips forward to stand.",
    ],
    avoid: "Bending from your back instead of your hips.",
  },
  {
    name: "Dumbbell Romanian Deadlift",
    category: "LEGS",
    group: "posterior",
    equipment: "dumbbell",
    muscles: "Hamstrings, glutes",
    cues: [
      "Hold the dumbbells in front of your thighs.",
      "Hinge your hips back with the dumbbells close to your legs.",
      "Take 3 seconds down so a light weight still works.",
    ],
  },
  {
    name: "Single-leg Romanian Deadlift",
    category: "LEGS",
    group: "posterior",
    equipment: "dumbbell",
    muscles: "Hamstrings, glutes, hip stability",
    cues: [
      "Stand on one leg with the dumbbell in the opposite hand.",
      "Move your torso and back leg as one plank.",
      "Keep your hips square to the floor.",
    ],
  },
  {
    name: "Barbell Hip Thrust",
    category: "LEGS",
    group: "posterior",
    equipment: "barbell",
    compound: true,
    muscles: "Glutes, hamstrings",
    cues: [
      "Upper back on the bench, padded bar in your hip crease.",
      "Tuck your chin slightly and keep your ribs down.",
      "Drive your hips up until your body is straight and hold 1 second.",
    ],
  },
  {
    name: "Single-leg Hip Thrust",
    category: "LEGS",
    group: "posterior",
    equipment: "bodyweight",
    muscles: "Glutes",
    cues: [
      "Upper back on the bench, one foot down, one leg raised.",
      "Drive up through the heel of the working leg.",
      "Hold 2 seconds at the top.",
    ],
  },
  {
    name: "Glute Bridge",
    category: "LEGS",
    group: "posterior",
    equipment: "bodyweight",
    muscles: "Glutes",
    cues: [
      "Lie down with bent knees, feet close to your hips.",
      "Drive your hips up and squeeze your glutes.",
      "Lower slowly without resting on the floor.",
    ],
  },
  {
    name: "Good Morning",
    category: "LEGS",
    group: "posterior",
    equipment: "barbell",
    muscles: "Hamstrings, lower back, glutes",
    cues: [
      "Bar on your upper back as in a squat, light weight.",
      "Hinge forward with a slight knee bend.",
      "Stop when your hamstrings are stretched, then stand up.",
    ],
  },
  {
    name: "Band Leg Curl",
    category: "LEGS",
    group: "posterior",
    equipment: "band",
    muscles: "Hamstrings",
    cues: [
      "Anchor the band low and lie face down with it around your ankles.",
      "Bend your knees and pull your heels toward your glutes.",
      "Return slowly.",
    ],
  },

  // ---------------------------------------------------------------- CORE
  {
    name: "Plank",
    category: "CORE",
    group: "core",
    equipment: "bodyweight",
    muscles: "Core",
    cues: [
      "Elbows under your shoulders, body straight from head to heels.",
      "Tighten your abs and glutes, ribs down.",
      "Log your seconds.",
    ],
  },
  {
    name: "Side Plank",
    category: "CORE",
    group: "core",
    equipment: "bodyweight",
    muscles: "Obliques, core",
    cues: [
      "Elbow under your shoulder, feet stacked.",
      "Hips high, body straight.",
      "Log seconds per side.",
    ],
  },
  {
    name: "Hanging Knee Raise",
    category: "CORE",
    group: "core",
    equipment: "pullup",
    muscles: "Lower abs, hip flexors",
    cues: [
      "Hang from the bar with active shoulders.",
      "Bring your knees to your chest while curling your pelvis.",
      "Lower under control with as little swing as possible.",
    ],
  },
  {
    name: "Hanging Leg Raise",
    category: "CORE",
    group: "core",
    equipment: "pullup",
    muscles: "Core, hip flexors",
    cues: [
      "Hang with straight legs.",
      "Raise your legs to parallel or higher.",
      "Take 2-3 seconds down without swinging.",
    ],
  },
  {
    name: "Dead Bug",
    category: "CORE",
    group: "core",
    equipment: "bodyweight",
    muscles: "Deep core",
    cues: [
      "Lie down with your arms straight up and knees at 90 degrees.",
      "Keep your lower back on the floor the whole time.",
      "Slowly extend the opposite arm and leg, return and switch.",
    ],
  },
  {
    name: "Ab Wheel / Barbell Rollout",
    category: "CORE",
    group: "core",
    equipment: "barbell",
    muscles: "Core, lats",
    cues: [
      "Kneel and hold a barbell loaded with small round plates.",
      "Roll forward as far as your lower back stays neutral.",
      "Pull back with your abs, not your hips.",
    ],
  },
  {
    name: "Band Pallof Press",
    category: "CORE",
    group: "core",
    equipment: "band",
    muscles: "Obliques, anti-rotation",
    cues: [
      "Anchor the band at chest height beside you.",
      "Hold the handle at your chest and press straight out.",
      "Hold 2 seconds without twisting, then return.",
    ],
  },
  {
    name: "Dumbbell Farmer Carry",
    category: "CORE",
    group: "core",
    equipment: "dumbbell",
    muscles: "Grip, core, traps",
    cues: [
      "Hold your heaviest dumbbells in both hands.",
      "Walk tall with shoulders down and short steps.",
      "Log your seconds.",
    ],
  },
];

export const LIBRARY: LibraryExercise[] = [...BASE, ...EXTRA];

export const LIBRARY_BY_NAME = new Map(LIBRARY.map((e) => [e.name, e]));

export function libraryEntry(name: string): LibraryExercise | undefined {
  return LIBRARY_BY_NAME.get(name);
}

/** Baris untuk tabel Exercise di database. */
export function toDbRow(e: LibraryExercise) {
  return {
    name: e.name,
    category: e.category,
    equipment: e.equipment,
    muscles: e.muscles,
    cues: e.cues.join(" "),
  };
}

/**
 * Alternatif = gerakan lain di grup otot sama yang polanya mirip.
 * Diambil dari tabel pola manual supaya yang muncul memang setara.
 */
const SWAP_GROUPS: string[][] = [
  [
    "Barbell Bench Press",
    "Dumbbell Bench Press",
    "Incline Barbell Bench Press",
    "Incline Dumbbell Press",
    "Feet-Elevated Push-up",
    "Deficit Push-up",
    "Push-up",
    "Dumbbell Floor Press",
    "Archer Push-up", "Wide-grip Push-up", "Band-resisted Push-up", "Dumbbell Squeeze Press",
  ],
  ["Dumbbell Fly", "Band Chest Fly", "Incline Dumbbell Fly"],
  ["Barbell Overhead Press", "Push Press", "Seated Dumbbell Shoulder Press", "Arnold Press", "Z Press", "Pike Push-up", "Wall Handstand Hold"],
  ["Dumbbell Lateral Raise", "Band Lateral Raise", "Dumbbell Front Raise"],
  ["Dumbbell Rear Delt Fly", "Band Face Pull", "Band Pull-apart", "Prone Y Raise", "Band External Rotation"],
  [
    "Overhead Dumbbell Triceps Extension",
    "Dumbbell Skull Crusher",
    "Band Triceps Pushdown",
    "Bench Dips",
    "Diamond Push-up",
    "Close-grip Bench Press",
    "Dumbbell Kickback",
    "Tate Press", "Barbell Skull Crusher", "Band Overhead Triceps Extension",
  ],
  ["Pull-up", "Chin-up", "Band-Assisted / Negative Pull-up", "Band Lat Pulldown", "Wide-grip Pull-up", "Band Straight-arm Pulldown"],
  [
    "Barbell Bent-over Row",
    "Pendlay Row",
    "One-arm Dumbbell Row",
    "Chest-supported Dumbbell Row",
    "Band Row",
    "Inverted Row",
    "Renegade Row",
    "Seal Row", "Underhand Barbell Row",
  ],
  ["Dumbbell Biceps Curl", "Hammer Curl", "Incline Dumbbell Curl", "Barbell Curl", "Band Biceps Curl", "Zottman Curl", "Concentration Curl", "Reverse Barbell Curl", "Cross-body Hammer Curl", "Spider Curl", "Dumbbell Wrist Curl"],
  ["Barbell Back Squat", "Front Squat", "Zercher Squat", "Goblet Squat", "Heels-elevated Goblet Squat", "Wall Sit", "Barbell Pause Squat", "Dumbbell Sumo Squat"],
  [
    "Bulgarian Split Squat",
    "Dumbbell Reverse Lunge",
    "Dumbbell Walking Lunge",
    "Dumbbell Step-up",
    "Cossack Squat",
    "Barbell Reverse Lunge",
    "Lateral Lunge", "Dumbbell Curtsy Lunge", "Barbell Walking Lunge", "Assisted Pistol Squat",
  ],
  [
    "Romanian Deadlift",
    "Dumbbell Romanian Deadlift",
    "Single-leg Romanian Deadlift",
    "Good Morning",
    "Conventional Deadlift",
    "Sumo Deadlift",
  ],
  ["Barbell Hip Thrust", "Single-leg Hip Thrust", "Glute Bridge", "Nordic Curl", "Band Leg Curl", "Barbell Glute Bridge", "Band Pull-through", "Band Lateral Walk", "Band Glute Kickback", "Frog Pump"],
  ["Standing Calf Raise", "Single-leg Calf Raise", "Seated Dumbbell Calf Raise"],
  ["Plank", "Side Plank", "Dead Bug", "Band Pallof Press", "Ab Wheel / Barbell Rollout", "Bird Dog", "Copenhagen Plank", "Plank Shoulder Tap", "Superman Hold"],
  ["Hanging Knee Raise", "Hanging Leg Raise", "V-up", "Hollow Hold", "Russian Twist", "Bicycle Crunch", "Reverse Crunch", "Flutter Kicks", "Toes-to-bar"],
  ["Burpee", "Mountain Climber", "Jump Squat", "Skater Jump", "High Knees", "Jumping Lunge", "Jumping Jack"],
  ["Dumbbell Thruster", "Dumbbell Clean & Press", "Man Maker", "Barbell Complex", "Dumbbell Snatch", "Dumbbell Swing", "Devil Press"],
  ["Barbell Shrug", "Dumbbell Shrug", "Upright Row"],
  ["Dumbbell Farmer Carry", "Suitcase Carry"],
];

const SWAP_LOOKUP = new Map<string, string[]>();
for (const g of SWAP_GROUPS) for (const n of g) SWAP_LOOKUP.set(n, g);

export function alternativesFor(name: string): string[] {
  return SWAP_LOOKUP.get(name) ?? [];
}

/** Exercises logged in seconds instead of reps. */
export const TIMED: ReadonlySet<string> = new Set([
  "Plank", "Side Plank", "Wall Sit", "Hollow Hold", "Mountain Climber", "High Knees",
  "Bear Crawl", "Dumbbell Farmer Carry", "Suitcase Carry",
  "Superman Hold", "Wall Handstand Hold", "Flutter Kicks", "Copenhagen Plank", "Jumping Jack",
]);

/** Exercises done one leg or one side at a time. */
export const PER_SIDE: Readonly<Record<string, "leg" | "side">> = {
  "Bulgarian Split Squat": "leg", "Dumbbell Reverse Lunge": "leg", "Dumbbell Walking Lunge": "leg",
  "Dumbbell Step-up": "leg", "Cossack Squat": "leg", "Barbell Reverse Lunge": "leg", "Lateral Lunge": "leg",
  "Single-leg Romanian Deadlift": "leg", "Single-leg Hip Thrust": "leg", "Single-leg Calf Raise": "leg",
  "Dead Bug": "side", "Renegade Row": "side", "Side Plank": "side", "Band Pallof Press": "side",
  "Suitcase Carry": "side", "One-arm Dumbbell Row": "side", "Concentration Curl": "side", "Archer Push-up": "side",
  "Band External Rotation": "side", "Cross-body Hammer Curl": "side", "Dumbbell Curtsy Lunge": "leg", "Assisted Pistol Squat": "leg", "Barbell Walking Lunge": "leg", "Band Lateral Walk": "side", "Band Glute Kickback": "leg", "Bird Dog": "side", "Copenhagen Plank": "side", "Dumbbell Snatch": "side",
};
