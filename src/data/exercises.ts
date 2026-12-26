export type Muscle =
  | 'chest' | 'deltoids' | 'biceps' | 'triceps' | 'forearm' | 'abs' | 'upper-back' | 'lower-back' | 'trapezius'
  | 'quadriceps' | 'adductors' | 'hamstring' | 'gluteal' | 'calves';

export interface Exercise {
  id: string;
  name: string;
  /** Cơ chính đứng đầu. */
  muscles: readonly [Muscle, ...Muscle[]];
  /** ID file Google Drive trong PDF. */
  videoId?: string;
  /** Số tạ là tạ đeo thêm, mặc định 0. */
  bodyweight?: boolean;
}

export const MUSCLE_NAMES: Record<Muscle, string> = {
  chest: 'Ngực', deltoids: 'Vai', biceps: 'Tay trước', triceps: 'Tay sau', forearm: 'Cẳng tay', abs: 'Bụng',
  'upper-back': 'Lưng', 'lower-back': 'Lưng dưới', trapezius: 'Cầu vai', quadriceps: 'Đùi trước',
  adductors: 'Đùi trong', hamstring: 'Đùi sau', gluteal: 'Mông', calves: 'Bắp chân',
};

const WIDE_VIDEO = '15YjKCY4-MLBZNyeWy-ddUc6EXz3VQ0Wy';
const CLOSE_VIDEO = '1oti3gJL6ZL0BI3-CrpakrROLxwf2aiQN';
const HINGE_VIDEO = '1CGwuJ_QlIdR2kQcut9IJNpLluZoUVQwa';

const LIST: Exercise[] = [
  { id: 'wide-grip-flat-press', name: 'Wide grip flat press', muscles: ['chest', 'triceps', 'deltoids'], videoId: '1miy_PpR_6uCvLKEY0sXkN2r_7qCe8R9Y' },
  { id: 'shoulder-press', name: 'Shoulder press (tay cầm dọc)', muscles: ['deltoids', 'triceps'], videoId: '1UZvsZHgk_Crv8aXQY0OuWsnLHfJIa3Vq' },
  { id: 'incline-press', name: 'Incline press', muscles: ['chest', 'deltoids'], videoId: '1IG1eZIG8hwTf0Wd12KOA3Lg_eeUmFopm' },
  { id: 'dumbbell-pullover', name: 'Dumbbell pullover', muscles: ['chest'], videoId: '1ru0T18XJ_LuBYFGHrWapLCxT6f8XVAiR' },
  { id: 'hip-cable-lateral-raise', name: 'Hip cable lateral raise', muscles: ['deltoids'], videoId: '17LfDvsQ1ojPRp9bY6zOb8j7dYchNsmOR' },
  { id: 'straight-bar-pushdown', name: 'Straight bar pushdown', muscles: ['triceps'], videoId: '1nLIV_uh3_3NRHABpxXYeX9o3IERdSZmw' },
  { id: 'wide-grip-pulldown', name: 'Wide grip pulldown', muscles: ['upper-back'], videoId: WIDE_VIDEO },
  { id: 'pull-up', name: 'Pull up', muscles: ['upper-back'], videoId: WIDE_VIDEO, bodyweight: true },
  { id: 'close-grip-pulldown', name: 'Close grip pulldown', muscles: ['upper-back'], videoId: CLOSE_VIDEO },
  { id: 'iliac-pulldown', name: 'Iliac pulldown', muscles: ['upper-back'], videoId: CLOSE_VIDEO },
  { id: 'chin-up', name: 'Chin up', muscles: ['upper-back', 'biceps'], videoId: CLOSE_VIDEO, bodyweight: true },
  { id: 'wide-grip-row', name: 'Wide grip row', muscles: ['upper-back', 'trapezius'], videoId: '1uHrFKCA8sA77eIAUtgbkrAbKmwl_35qE' },
  { id: 'kelso-shrug', name: 'Kelso shrug', muscles: ['trapezius'], videoId: '1zofZRmQDxBgmCCvg7CK8Hpz5WXFKIm1F' },
  { id: 'biceps-incline-curl', name: 'Biceps incline supinated curl', muscles: ['biceps'], videoId: '1tHMu6ItaZxdwb5Jyijm8bNhTc6acFe3l' },
  { id: 'pronated-curl', name: 'Pronated curl', muscles: ['forearm', 'biceps'], videoId: '1Pt7dBqR6H9cPhbFddyXFCiOIq5BgGg3o' },
  { id: 'hip-adduction', name: 'Hip adduction', muscles: ['adductors'], videoId: '13nKHlX-2zPACnEzaLfwKL84DO-GWLTH3' },
  { id: 'hip-abduction', name: 'Hip abduction', muscles: ['gluteal'], videoId: '1q9lOpfcTvxlRpZmsE0mPVFtCTfKzSwMJ' },
  { id: 'calves-raises', name: 'Calves raises', muscles: ['calves'] },
  { id: 'abs-crunches', name: 'Abs crunches', muscles: ['abs'], videoId: '1Sw85O91IKZLfvBEPmWVVcv31_PDgprSt' },
  { id: 'leg-extension', name: 'Leg extension', muscles: ['quadriceps'], videoId: '1U1ZC0mxWEUsztQiEH6RFwPVcuIjzUPx1' },
  { id: 'leg-curl', name: 'Leg curl', muscles: ['hamstring'], videoId: '1GUxKQWRevxe83xrr62PBb4Mo77jxb4Q1' },
  { id: 'leg-press', name: 'Leg press', muscles: ['quadriceps', 'gluteal'], videoId: '1wlCAFc9UFDqbHZEcMpnIrlS1Y0zsZMS7' },
  { id: 'smith-squat', name: 'Smith squat', muscles: ['quadriceps', 'gluteal'], videoId: '1sLFO3T3brka8jBclvg1SDpLn9v5kez-f' },
  { id: 'rdl', name: 'RDL', muscles: ['hamstring', 'gluteal', 'lower-back'], videoId: HINGE_VIDEO },
  { id: 'sldl', name: 'SLDL', muscles: ['hamstring', 'gluteal', 'lower-back'], videoId: HINGE_VIDEO },
  { id: 'hip-extension-45', name: '45 hip extension', muscles: ['hamstring', 'gluteal', 'lower-back'], videoId: HINGE_VIDEO, bodyweight: true },
];

export const EXERCISES: Readonly<Record<string, Exercise | undefined>> = Object.fromEntries(LIST.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const exercise = EXERCISES[id];
  if (!exercise) throw new Error(`Không có bài tập: ${id}`);
  return exercise;
}
