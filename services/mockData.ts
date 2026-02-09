import { Question, Test, StudyMaterial, VideoTutorial } from '@/types';
import { vidQuestions, vidTests } from './vidData';

// Comprehensive Zimbabwe Highway Code Questions
export const sampleQuestions: Question[] = [
  // Highway Code - Signals & Rules
  {
    id: '1',
    question_text: 'What does a red traffic light mean?',
    options: ['Proceed with caution', 'Stop', 'Slow down', 'Give way'],
    correct_answer: 1,
    category: 'highway_code',
    difficulty: 'easy',
  },
  {
    id: '2',
    question_text: 'What is the maximum speed limit in urban areas in Zimbabwe?',
    options: ['40 km/h', '50 km/h', '60 km/h', '80 km/h'],
    correct_answer: 2,
    category: 'highway_code',
    difficulty: 'medium',
  },
  {
    id: '7',
    question_text: 'What does a broken white line in the center of the road mean?',
    options: ['No overtaking', 'You may overtake if safe', 'Road works ahead', 'Give way'],
    correct_answer: 1,
    category: 'highway_code',
    difficulty: 'easy',
  },
  {
    id: '8',
    question_text: 'At a four-way stop, who has right of way?',
    options: ['The largest vehicle', 'The vehicle that arrived first', 'Vehicles from the right', 'Vehicles going straight'],
    correct_answer: 1,
    category: 'highway_code',
    difficulty: 'medium',
  },
  {
    id: '9',
    question_text: 'When are you allowed to overtake on the left?',
    options: ['Never', 'When the vehicle ahead is turning right', 'On a freeway only', 'When you are in a rush'],
    correct_answer: 1,
    category: 'highway_code',
    difficulty: 'hard',
  },
  {
    id: '10',
    question_text: 'What is the rule regarding emergency vehicles?',
    options: ['Speed up to stay ahead', 'Stop immediately wherever you are', 'Give way and move to the left safely', 'Ignore them'],
    correct_answer: 2,
    category: 'highway_code',
    difficulty: 'easy',
  },

  // Road Signs
  {
    id: '3',
    question_text: 'What does a triangular road sign indicate?',
    options: ['Prohibition', 'Warning', 'Information', 'Mandatory instruction'],
    correct_answer: 1,
    category: 'road_signs',
    difficulty: 'easy',
    image_url: 'road_sign_warning',
  },
  {
    id: '11',
    question_text: 'What shape is a "STOP" sign?',
    options: ['Circle', 'Triangle', 'Octagon', 'Rectangle'],
    correct_answer: 2,
    category: 'road_signs',
    difficulty: 'easy',
    image_url: 'road_sign_stop',
  },
  {
    id: '12',
    question_text: 'A circular sign with a red border usually indicates:',
    options: ['Information', 'Warning', 'Prohibition or Restriction', 'Direction'],
    correct_answer: 2,
    category: 'road_signs',
    difficulty: 'medium',
  },
  {
    id: '13',
    question_text: 'What does a sign with a blue background and white arrow indicate?',
    options: ['Warning', 'Prohibition', 'Mandatory direction', 'Tourist information'],
    correct_answer: 2,
    category: 'road_signs',
    difficulty: 'medium',
  },

  // Safety & Vehicle Controls
  {
    id: '4',
    question_text: 'When approaching a pedestrian crossing with people waiting, you should:',
    options: ['Speed up to pass quickly', 'Sound your horn', 'Stop and give way', 'Flash your lights'],
    correct_answer: 2,
    category: 'safety',
    difficulty: 'easy',
  },
  {
    id: '5',
    question_text: 'What is the legal blood alcohol limit for drivers in Zimbabwe?',
    options: ['0.00%', '0.02%', '0.05%', '0.08%'],
    correct_answer: 2,
    category: 'safety',
    difficulty: 'medium',
  },
  {
    id: '6',
    question_text: 'When must you use your vehicle headlights?',
    options: ['Only at night', 'During rain or poor visibility', 'Between sunset and sunrise, and poor visibility', 'Whenever you want'],
    correct_answer: 2,
    category: 'vehicle_controls',
    difficulty: 'medium',
  },
  {
    id: '14',
    question_text: 'How often should you check your mirrors while driving?',
    options: ['Every 5-8 seconds', 'Only when turning', 'Every minute', 'When stopped'],
    correct_answer: 0,
    category: 'safety',
    difficulty: 'medium',
  },
  {
    id: '15',
    question_text: 'What is the first thing you should do if your tyre bursts while driving?',
    options: ['Brake hard', 'Pull the handbrake', 'Hold the steering wheel firmly and keep straight', 'Accelerate'],
    correct_answer: 2,
    category: 'vehicle_controls',
    difficulty: 'hard',
  },
  {
    id: '16',
    question_text: 'What is the purpose of the "blind spot" check?',
    options: ['To see passengers', 'To see areas not visible in mirrors', 'To check fuel level', 'To look at the radio'],
    correct_answer: 1,
    category: 'safety',
    difficulty: 'easy',
  },
  // VID Specific
  {
    id: '17',
    question_text: 'During a hill start, which brake should be applied?',
    options: ['Footbrake only', 'Handbrake', 'Engine brake', 'No brake needed'],
    correct_answer: 1,
    category: 'vid_questions',
    difficulty: 'medium',
  },
  {
    id: '18',
    question_text: 'What is the main cause of skidding?',
    options: ['Worn tyres', 'Speeding for conditions', 'Good brakes', 'Dry roads'],
    correct_answer: 1,
    category: 'vid_questions',
    difficulty: 'medium',
  }
];

export const allQuestions: Question[] = [...sampleQuestions, ...(vidQuestions as Question[])];

export const sampleTests: Test[] = [
  {
    id: 'test-1',
    title: 'Highway Code Basics',
    description: 'Test your knowledge of basic highway code rules',
    category: 'highway_code',
    questions: allQuestions.filter(q => q.category === 'highway_code'),
    passing_score: 70,
    created_at: new Date().toISOString(),
  },
  {
    id: 'test-2',
    title: 'Road Signs & Safety',
    description: 'Learn about road signs and safety regulations',
    category: 'road_signs',
    questions: allQuestions.filter(q => q.category === 'road_signs'),
    time_limit: 10,
    passing_score: 80,
    created_at: new Date().toISOString(),
  },
  {
    id: 'test-3',
    title: 'VID Practice Test',
    description: 'Complete practice test for Zimbabwe provisional license',
    category: 'vid_questions',
    questions: allQuestions.filter(q => q.category === 'vid_questions').slice(0, 25),
    time_limit: 20,
    passing_score: 75,
    created_at: new Date().toISOString(),
  },
  {
    id: 'test-4',
    title: 'Full Mock Exam',
    description: 'Simulation of the real Provisional License Test',
    category: 'vid_questions',
    questions: allQuestions.filter(q => q.category === 'vid_questions').slice(0, 25),
    time_limit: 15,
    passing_score: 88, // Typically very high requirement 22/25
    created_at: new Date().toISOString(),
  },
  ...((vidTests as any[]).map((t) => {
    const byId = new Map<string, Question>(allQuestions.map((q) => [q.id, q]));
    const questions = (t.questionIds || [])
      .map((id: string) => byId.get(id))
      .filter(Boolean)
      .slice(0, 25) as Question[];

    questions.sort((a, b) => {
      const ma = String(a.id).match(/^vid-(\d+)-(\d+)$/);
      const mb = String(b.id).match(/^vid-(\d+)-(\d+)$/);
      const pa = ma ? Number(ma[1]) : 0;
      const qa = ma ? Number(ma[2]) : 0;
      const pb = mb ? Number(mb[1]) : 0;
      const qb = mb ? Number(mb[2]) : 0;
      return pa - pb || qa - qb;
    });
    return {
      id: t.id,
      title: t.title,
      description: t.description,
      category: t.category,
      questions,
      time_limit: t.time_limit,
      passing_score: t.passing_score,
      created_at: new Date().toISOString(),
    } as Test;
  }) as Test[]),
];

export const sampleStudyMaterials: StudyMaterial[] = [
  {
    id: 'sm-1',
    title: 'Zimbabwe Highway Code Overview',
    category: 'highway_code',
    content: `# Zimbabwe Highway Code

![Traffic sign example](asset://tests/test1-q7.jpg)

The highway code contains essential rules and guidelines for road users in Zimbabwe. Key points include:

### Road Signs (Quick Visual Reference)

![Give way example](asset://tests/test1-q8.jpg)

![No entry example](asset://tests/test1-q9.jpg)

![Road marking example](asset://tests/test1-q12.jpg)

### Traffic Signals
- **Red light**: Stop completely behind the stop line.
- **Amber light**: Stop if it is safe to do so; usually warns that red is coming.
- **Green light**: Proceed if the intersection is clear.

### Speed Limits
- **Urban areas**: 60 km/h (unless otherwise signed)
- **Rural/Open roads**: 80 km/h (for light vehicles) / 120 km/h on wide tarred roads designated as such.
- **Heavy Vehicles**: Restricted to 80 km/h.

### Right of Way
- **Intersections**: Give way to traffic from your right at uncontrolled intersections and roundabouts.
- **Pedestrians**: Always stop for pedestrians at zebra crossings.
- **Emergency Vehicles**: Pull over safely to give way to police, ambulance, or fire brigade vehicles using sirens.

### Overtaking
- Overtake on the right side.
- Do NOT overtake on a solid white line, near a hill crest, or at intersections.
- Ensure the road ahead is clear before starting your maneuver.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-2',
    title: 'Essential Driving Tips',
    category: 'driving_tips',
    content: `# Essential Driving Tips

### Before You Start aka "Cockpit Drill"
1. **Doors**: Ensure all doors are closed securely.
2. **Seat**: Adjust your seat to reach pedals comfortably.
3. **Mirrors**: Adjust rear-view and side mirrors for maximum visibility.
4. **Seatbelt**: Fasten your seatbelt and ensure passengers do too.

### Defensive Driving
- **Observation**: Keep looking ahead, checking mirrors every 5-8 seconds.
- **Space Cushion**: Maintain a 2-second gap (3 seconds in wet weather) behind the car in front.
- **Anticipation**: Expect other drivers to make mistakes.

### In Bad Weather
- **Rain**: Reduce speed, turn on headlights (low beam), and increase following distance.
- **Fog**: Use fog lights if available, or low beams. Do NOT use high beams.
- **Night Driving**: Watch for pedestrians and animals. Dim lights for oncoming traffic.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-3',
    title: 'VID Test Preparation Guide',
    category: 'vid_questions',
    content: `# VID Test Preparation

### What to Expect
The Vehicle Inspection Department (VID) provisional test is a computer-based or written multiple-choice exam.

**Topics Covered:**
1. **Highway Code**: Rules of the road, positioning, priorities.
2. **Road Signs**: Warning, Regulatory, Informative signs.
3. **Vehicle Controls**: Knowledge of car parts and operation.
4. **Safety**: Hazard perception (though mostly theory).

### Key Passing Requirement
- The pass mark is usually **88%** (22 out of 25 questions correct). High accuracy is required.
- You have **8 minutes** (computer test) typically, but mock tests here give more time for learning.

### Top Tips
- Read the question **carefully**. "Which of these is NOT allowed" changes the answer completely.
- Don't rush. 8 minutes is enough if you know the answers.
- Memorize the **distances** (stopping distances, parking distances).
- Know your **lines** (solid vs broken, white vs yellow).
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-4',
    title: 'Road Signs Reference',
    category: 'highway_code',
    content: `# Road Signs Guide

![Speed / restriction example](asset://tests/test2-q1.jpg)

## Regulatory Signs

![Regulatory example](asset://tests/test2-q2.jpg)

## Warning Signs

![Warning example](asset://tests/test2-q3.jpg)

### Warning Signs (Triangular, Red Border)
- **Crossroads**: Warning of an intersection ahead.
- **Pedestrian Crossing**: Watch for people crossing.
- **Slippery Road**: Danger of skidding (especially when wet).
- **Steep Descent**: Gear down, low gear.

![Extra warning example](asset://tests/test3-q8.jpg)

### Regulatory Signs (Circular)
- **Speed Limit**: Must obey maximum speed.
- **No Entry**: Do not enter.
- **No Overtaking**: Prohibited to overtake.
  - **Speed Limit (e.g., 60)**: Maximum legal speed.
  - **No U-Turn**: Forbidden to turn around.
- **Blue Background (Mandatory)**:
  - **Keep Left**: You MUST pass to the left.
  - **Turn Left/Right**: You MUST turn.

### Information Signs (Rectangular)
- **Parking**: Blue "P".
- **Hospital**: Blue "H".
- **Destination Signs**: Green with white text (usually).

### Road Markings
- **Solid White Line**: Do not cross (no overtaking).
- **Broken White Line**: Overtake with care.
- **Double White Lines**: Strictly no crossing.
- **Yellow Lines (Edge)**: No Parking (Single) or No Stopping (Double).
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-5',
    title: 'Warning Signs (Learn by Pictures)',
    category: 'highway_code',
    content: `# Warning Signs (Pictures)

Warning signs alert you to hazards ahead. Slow down, observe, and be ready.

## Pedestrian Crossing

![Pedestrian Crossing](asset://tests/test7-q1.jpg)

- Expect people crossing.
- Reduce speed near schools, markets, and busy streets.

## Slippery Road

![Slippery Road](asset://tests/test7-q2.jpg)

- Increase following distance.
- Brake gently and avoid harsh steering.

## Crossroads Ahead

![Crossroads Ahead](asset://tests/test7-q3.jpg)

- Be ready for vehicles entering from left/right.
- Check mirrors and reduce speed.

## Curve Ahead

![Curve Ahead](asset://tests/test7-q7.jpg)

- Slow down before the bend.
- Keep correct lane position.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-6',
    title: 'Regulatory Signs (Must Obey)',
    category: 'highway_code',
    content: `# Regulatory Signs (Must Obey)

Regulatory signs give instructions. Not obeying them can cause accidents and traffic penalties.

## STOP

![STOP](asset://tests/test1-q8.jpg)

- Stop fully.
- Look both ways.
- Proceed only when safe.

## GIVE WAY / YIELD

![Give Way](asset://tests/test1-q8.jpg)

- Slow down.
- Give priority to traffic on the main road.

## NO ENTRY

![No Entry](asset://tests/test1-q9.jpg)

- Do not enter.
- Look for another route.

## SPEED LIMIT EXAMPLE

![Speed Limit Example](asset://tests/test2-q1.jpg)

- This is the maximum legal speed.
- Adjust lower for rain, traffic, pedestrians, and visibility.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-7',
    title: 'Information Signs (Guidance)',
    category: 'highway_code',
    content: `# Information Signs (Guidance)

Information signs help you find services and directions.

## Parking

![Parking](asset://tests/test9-q7.jpg)

- Indicates parking area.

## Hospital

![Hospital](asset://tests/test10-q1.jpg)

- Guides you to medical services.

## Fuel

![Fuel](asset://tests/test10-q2.jpg)

- Indicates a fuel station nearby.

Tip: Information signs do not override road rules. Always obey regulatory signs and markings.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sm-8',
    title: 'Road Markings (Lines & Meaning)',
    category: 'highway_code',
    content: `# Road Markings (Lines & Meaning)

Road markings work together with signs. Always scan the road surface.

## Broken White Line (Overtake if Safe)

![Broken Line](asset://tests/test12-q17.jpg)

- You may cross when it is safe and legal.
- Check mirrors, signal, and ensure clear distance.

## Solid White Line (Do Not Cross)

![Solid Line](asset://tests/test12-q18.jpg)

- Do not cross.
- Often used where visibility is limited.

## Double Solid Lines (Strict)

![Double Solid Lines](asset://tests/test12-q19.jpg)

- Treat as no crossing.

## Yellow Edge Lines

- Single yellow: no parking (depending on local rules).
- Double yellow: no stopping.

Always follow the safest option if you are unsure.
`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const sampleVideoTutorials: VideoTutorial[] = [
  {
    id: 'vt-1',
    title: 'Basic Vehicle Controls (Introduction)',
    description: 'Learn the basic vehicle controls before your first lesson.',
    category: 'basics',
    url: 'https://aplusdrivingschoolzw.vercel.app/',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'vt-2',
    title: 'Road Signs & Meanings (Quick Guide)',
    description: 'Quick guide to common road signs and what they mean.',
    category: 'road_signs',
    url: 'https://aplusdrivingschoolzw.vercel.app/',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];
