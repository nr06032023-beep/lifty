import { DifficultyLevel, ExerciseScope, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type ExerciseSeed = {
  name: string;
  muscleGroup: string;
  secondaryMuscles?: string;
  category: string;
  equipment: string;
  difficulty: DifficultyLevel;
  description: string;
  tips?: string;
  commonMistakes?: string;
};

// Catalogo global de ejercicios tipicos de gimnasio. Sirve de base para que los
// entrenadores construyan rutinas sin tener que cargar cada ejercicio a mano.
// imageUrl / videoUrl quedan sin completar a proposito: la estrategia de
// almacenamiento de archivos todavia no fue definida (ver docs/02-arquitectura),
// asi que no corresponde inventar URLs de terceros aca. Se completan editando
// el ejercicio desde la biblioteca una vez que exista un proveedor de media.
const exercises: ExerciseSeed[] = [
  // Pecho (empuje)
  {
    name: "Press de banca con barra",
    muscleGroup: "Pecho",
    secondaryMuscles: "Triceps, Hombro anterior",
    category: "Empuje",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description:
      "Press horizontal acostado en banco plano, agarre un poco mas ancho que los hombros.",
    tips: "Bajar la barra con control hasta tocar el pecho, mantener los omoplatos retraidos.",
    commonMistakes: "Rebotar la barra en el pecho y despegar los gluteos del banco."
  },
  {
    name: "Press inclinado con mancuernas",
    muscleGroup: "Pecho",
    secondaryMuscles: "Hombro anterior, Triceps",
    category: "Empuje",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Press en banco inclinado 30-45 grados con mancuernas.",
    tips: "El inclinado prioriza la parte superior del pectoral.",
    commonMistakes: "Inclinar demasiado el banco y convertirlo en un press de hombro."
  },
  {
    name: "Aperturas con mancuernas",
    muscleGroup: "Pecho",
    category: "Empuje",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Ejercicio de aislamiento para pecho en banco plano.",
    tips: "Mantener un quiebre leve en el codo durante todo el recorrido.",
    commonMistakes: "Bajar demasiado el peso y forzar el hombro."
  },
  {
    name: "Fondos en paralelas",
    muscleGroup: "Pecho",
    secondaryMuscles: "Triceps, Hombro anterior",
    category: "Empuje",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.ADVANCED,
    description:
      "Fondos en barras paralelas inclinando el torso hacia adelante para enfatizar pecho.",
    commonMistakes: "Bajar en exceso y sobrecargar el hombro."
  },
  {
    name: "Press en maquina",
    muscleGroup: "Pecho",
    category: "Empuje",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description:
      "Press de pecho guiado, ideal para principiantes o trabajo de volumen sin fatiga de estabilizadores."
  },

  // Espalda (traccion)
  {
    name: "Dominadas",
    muscleGroup: "Espalda",
    secondaryMuscles: "Biceps, Antebrazo",
    category: "Traccion",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.ADVANCED,
    description: "Traccion vertical en barra con agarre prono.",
    tips: "Iniciar el movimiento llevando los omoplatos hacia abajo antes de flexionar el codo.",
    commonMistakes: "Usar impulso de piernas o balanceo del cuerpo."
  },
  {
    name: "Remo con barra",
    muscleGroup: "Espalda",
    secondaryMuscles: "Biceps, Lumbares",
    category: "Traccion",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Remo con torso inclinado, tirando la barra hacia el abdomen.",
    commonMistakes: "Redondear la espalda baja durante la traccion."
  },
  {
    name: "Jalon al pecho",
    muscleGroup: "Espalda",
    secondaryMuscles: "Biceps",
    category: "Traccion",
    equipment: "Polea",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Traccion vertical en polea alta, buena progresion antes de dominadas."
  },
  {
    name: "Remo en polea baja",
    muscleGroup: "Espalda",
    secondaryMuscles: "Biceps, Lumbares",
    category: "Traccion",
    equipment: "Polea",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Remo sentado con agarre neutro, tirando hacia el abdomen."
  },
  {
    name: "Peso muerto",
    muscleGroup: "Espalda",
    secondaryMuscles: "Isquiotibiales, Gluteos, Lumbares",
    category: "Traccion",
    equipment: "Barra",
    difficulty: DifficultyLevel.ADVANCED,
    description: "Levantamiento de la barra desde el piso manteniendo la espalda neutra.",
    tips: "Empujar el piso con los pies y mantener la barra pegada al cuerpo.",
    commonMistakes: "Redondear la espalda baja o alejar la barra del cuerpo."
  },

  // Piernas
  {
    name: "Sentadilla con barra",
    muscleGroup: "Cuadriceps",
    secondaryMuscles: "Gluteos, Isquiotibiales",
    category: "Pierna",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Sentadilla trasera con barra sobre los trapecios.",
    tips: "Bajar hasta que el pliegue de la cadera pase la rodilla, manteniendo el pecho arriba.",
    commonMistakes: "Que las rodillas colapsen hacia adentro."
  },
  {
    name: "Prensa de piernas",
    muscleGroup: "Cuadriceps",
    secondaryMuscles: "Gluteos",
    category: "Pierna",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Empuje de piernas en maquina inclinada, alternativa segura a la sentadilla libre."
  },
  {
    name: "Zancadas con mancuernas",
    muscleGroup: "Cuadriceps",
    secondaryMuscles: "Gluteos, Isquiotibiales",
    category: "Pierna",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Paso adelante o caminando, flexionando ambas rodillas a 90 grados."
  },
  {
    name: "Peso muerto rumano",
    muscleGroup: "Isquiotibiales",
    secondaryMuscles: "Gluteos, Lumbares",
    category: "Pierna",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Bisagra de cadera con piernas casi extendidas, foco en isquiotibiales.",
    commonMistakes: "Flexionar demasiado la rodilla y perder tension en el isquiotibial."
  },
  {
    name: "Extension de cuadriceps",
    muscleGroup: "Cuadriceps",
    category: "Pierna",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Aislamiento de cuadriceps en maquina extensora."
  },
  {
    name: "Curl femoral",
    muscleGroup: "Isquiotibiales",
    category: "Pierna",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Aislamiento de isquiotibiales en maquina, acostado o sentado."
  },
  {
    name: "Elevacion de talones",
    muscleGroup: "Pantorrillas",
    category: "Pierna",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Elevacion de talones de pie o sentado para trabajar gemelos y soleo."
  },

  // Hombros
  {
    name: "Press militar con barra",
    muscleGroup: "Hombros",
    secondaryMuscles: "Triceps",
    category: "Hombro",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description:
      "Press vertical de pie o sentado, barra desde los hombros hasta arriba de la cabeza."
  },
  {
    name: "Elevaciones laterales",
    muscleGroup: "Hombros",
    category: "Hombro",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Aislamiento de deltoide medio, brazos casi extendidos hacia los costados.",
    commonMistakes: "Usar impulso o subir el peso por encima de la altura del hombro."
  },
  {
    name: "Elevaciones frontales",
    muscleGroup: "Hombros",
    category: "Hombro",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.BEGINNER,
    description:
      "Aislamiento de deltoide anterior, elevando el peso al frente hasta la altura del hombro."
  },
  {
    name: "Pajaro (deltoide posterior)",
    muscleGroup: "Hombros",
    secondaryMuscles: "Espalda alta",
    category: "Hombro",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Aislamiento de deltoide posterior, torso inclinado hacia adelante."
  },

  // Brazos - biceps
  {
    name: "Curl con barra",
    muscleGroup: "Biceps",
    category: "Brazo",
    equipment: "Barra",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Flexion de codo de pie con barra recta o Z."
  },
  {
    name: "Curl martillo",
    muscleGroup: "Biceps",
    secondaryMuscles: "Antebrazo",
    category: "Brazo",
    equipment: "Mancuernas",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Curl con agarre neutro, trabaja braquial y antebrazo ademas del biceps."
  },
  {
    name: "Curl en banco Scott",
    muscleGroup: "Biceps",
    category: "Brazo",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Curl apoyado en banco Scott, aisla el biceps evitando impulso."
  },

  // Brazos - triceps
  {
    name: "Press frances",
    muscleGroup: "Triceps",
    category: "Brazo",
    equipment: "Barra",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Extension de triceps acostado, barra desde la frente hacia arriba."
  },
  {
    name: "Extension de triceps en polea",
    muscleGroup: "Triceps",
    category: "Brazo",
    equipment: "Polea",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Extension de codo de pie frente a la polea alta, codos pegados al torso."
  },
  {
    name: "Fondos de triceps en banco",
    muscleGroup: "Triceps",
    secondaryMuscles: "Hombro anterior",
    category: "Brazo",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Fondos apoyando las manos en un banco detras del cuerpo."
  },

  // Core
  {
    name: "Plancha abdominal",
    muscleGroup: "Abdominales",
    secondaryMuscles: "Lumbares",
    category: "Core",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Isometrico de core apoyado en antebrazos y punta de pies.",
    commonMistakes: "Dejar caer la cadera o elevarla demasiado."
  },
  {
    name: "Crunch abdominal",
    muscleGroup: "Abdominales",
    category: "Core",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Flexion de tronco acostado, foco en el recto abdominal."
  },
  {
    name: "Elevacion de piernas colgado",
    muscleGroup: "Abdominales",
    secondaryMuscles: "Flexores de cadera",
    category: "Core",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Colgado de una barra, elevar las piernas controlando el balanceo."
  },
  {
    name: "Giro ruso (Russian twist)",
    muscleGroup: "Abdominales",
    secondaryMuscles: "Oblicuos",
    category: "Core",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Rotacion de tronco sentado, con o sin peso adicional."
  },

  // Cardio
  {
    name: "Cinta de correr",
    muscleGroup: "Cardiovascular",
    category: "Cardio",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Carrera o caminata en cinta, util para acondicionamiento general."
  },
  {
    name: "Bicicleta fija",
    muscleGroup: "Cardiovascular",
    secondaryMuscles: "Cuadriceps",
    category: "Cardio",
    equipment: "Maquina",
    difficulty: DifficultyLevel.BEGINNER,
    description: "Trabajo cardiovascular de bajo impacto articular."
  },
  {
    name: "Remo (maquina de remo)",
    muscleGroup: "Cardiovascular",
    secondaryMuscles: "Espalda, Piernas",
    category: "Cardio",
    equipment: "Maquina",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Ejercicio cardiovascular de cuerpo completo en maquina de remo."
  },
  {
    name: "Burpees",
    muscleGroup: "Cardiovascular",
    secondaryMuscles: "Pecho, Piernas, Core",
    category: "Cardio",
    equipment: "Peso corporal",
    difficulty: DifficultyLevel.INTERMEDIATE,
    description: "Ejercicio de cuerpo completo de alta intensidad, sin equipamiento."
  }
];

// Rutinas prearmadas (plantillas globales, isTemplate=true, sin organizacion).
// Cada gimnasio las puede clonar y despues editarlas libremente desde su propio panel.
type TemplateExerciseSeed = {
  exerciseName: string;
  order: number;
  sets?: number;
  reps?: string;
  restSeconds?: number;
};

type TemplateSeed = {
  name: string;
  description: string;
  exercises: TemplateExerciseSeed[];
};

const templates: TemplateSeed[] = [
  {
    name: "Push (empuje)",
    description: "Pecho, hombro y triceps. Primer dia del split clasico push/pull/legs.",
    exercises: [
      {
        exerciseName: "Press de banca con barra",
        order: 1,
        sets: 4,
        reps: "6-8",
        restSeconds: 120
      },
      {
        exerciseName: "Press inclinado con mancuernas",
        order: 2,
        sets: 3,
        reps: "8-10",
        restSeconds: 90
      },
      { exerciseName: "Press militar con barra", order: 3, sets: 3, reps: "8-10", restSeconds: 90 },
      { exerciseName: "Elevaciones laterales", order: 4, sets: 3, reps: "12-15", restSeconds: 60 },
      {
        exerciseName: "Extension de triceps en polea",
        order: 5,
        sets: 3,
        reps: "12-15",
        restSeconds: 60
      }
    ]
  },
  {
    name: "Pull (traccion)",
    description: "Espalda y biceps. Segundo dia del split clasico push/pull/legs.",
    exercises: [
      { exerciseName: "Peso muerto", order: 1, sets: 4, reps: "5-6", restSeconds: 150 },
      { exerciseName: "Dominadas", order: 2, sets: 4, reps: "6-10", restSeconds: 120 },
      { exerciseName: "Remo con barra", order: 3, sets: 3, reps: "8-10", restSeconds: 90 },
      { exerciseName: "Jalon al pecho", order: 4, sets: 3, reps: "10-12", restSeconds: 90 },
      { exerciseName: "Curl con barra", order: 5, sets: 3, reps: "10-12", restSeconds: 60 }
    ]
  },
  {
    name: "Legs (piernas)",
    description:
      "Cuadriceps, isquiotibiales, gluteos y pantorrillas. Tercer dia del split push/pull/legs.",
    exercises: [
      { exerciseName: "Sentadilla con barra", order: 1, sets: 4, reps: "6-8", restSeconds: 150 },
      { exerciseName: "Peso muerto rumano", order: 2, sets: 3, reps: "8-10", restSeconds: 120 },
      { exerciseName: "Prensa de piernas", order: 3, sets: 3, reps: "10-12", restSeconds: 90 },
      { exerciseName: "Curl femoral", order: 4, sets: 3, reps: "12-15", restSeconds: 60 },
      { exerciseName: "Elevacion de talones", order: 5, sets: 4, reps: "15-20", restSeconds: 45 }
    ]
  },
  {
    name: "Full Body",
    description: "Cuerpo completo en una sola sesion. Ideal para 2-3 dias por semana.",
    exercises: [
      { exerciseName: "Sentadilla con barra", order: 1, sets: 3, reps: "8-10", restSeconds: 120 },
      {
        exerciseName: "Press de banca con barra",
        order: 2,
        sets: 3,
        reps: "8-10",
        restSeconds: 90
      },
      { exerciseName: "Remo en polea baja", order: 3, sets: 3, reps: "10-12", restSeconds: 90 },
      {
        exerciseName: "Press militar con barra",
        order: 4,
        sets: 2,
        reps: "10-12",
        restSeconds: 60
      },
      { exerciseName: "Plancha abdominal", order: 5, sets: 3, reps: "30-45s", restSeconds: 45 }
    ]
  }
];

async function seedExercises(): Promise<Map<string, string>> {
  const idByName = new Map<string, string>();

  for (const item of exercises) {
    const existing = await prisma.exercise.findFirst({
      where: { name: item.name, scope: ExerciseScope.GLOBAL }
    });

    const exercise =
      existing ??
      (await prisma.exercise.create({
        data: {
          organizationId: null,
          scope: ExerciseScope.GLOBAL,
          name: item.name,
          muscleGroup: item.muscleGroup,
          secondaryMuscles: item.secondaryMuscles ?? null,
          category: item.category,
          equipment: item.equipment,
          difficulty: item.difficulty,
          description: item.description,
          tips: item.tips ?? null,
          commonMistakes: item.commonMistakes ?? null
        }
      }));

    idByName.set(item.name, exercise.id);
  }

  console.log(`Catalogo de ejercicios: ${idByName.size} ejercicios globales disponibles.`);
  return idByName;
}

async function seedTemplates(idByName: Map<string, string>): Promise<void> {
  for (const template of templates) {
    const existing = await prisma.routine.findFirst({
      where: { name: template.name, isTemplate: true }
    });

    if (existing) continue;

    const exerciseCreates = template.exercises.map((item) => {
      const exerciseId = idByName.get(item.exerciseName);
      if (!exerciseId) {
        throw new Error(
          `No se encontro el ejercicio "${item.exerciseName}" para la plantilla "${template.name}".`
        );
      }
      return {
        exerciseId,
        order: item.order,
        sets: item.sets ?? null,
        reps: item.reps ?? null,
        restSeconds: item.restSeconds ?? null
      };
    });

    await prisma.routine.create({
      data: {
        organizationId: null,
        isTemplate: true,
        name: template.name,
        description: template.description,
        versions: {
          create: {
            version: 1,
            notes: "Plantilla inicial.",
            exercises: { create: exerciseCreates }
          }
        }
      }
    });
  }

  console.log(
    `Plantillas de rutina: ${templates.length} disponibles (Push, Pull, Legs, Full Body).`
  );
}

async function main(): Promise<void> {
  const idByName = await seedExercises();
  await seedTemplates(idByName);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
