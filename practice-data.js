/* =====================================================================
   MED PASS PRACTICE: scenario content.
   Each scenario is one object in SCENARIOS. practice.js runs any scenario
   with this shape, so new ones can be added without touching the game.

   Fictional patient. Teaching content only, not a clinical reference.

   chart.trend:  rows of [label, unit, normal range, [values...], [flags...]]
                 flags: 'L' low, 'H' high, 'A' abnormal, '' normal
   steps:        { type: 'choice' } one question
                 { type: 'meds' }   the medication pass
   show:         how many chart time columns are visible at that step
   ===================================================================== */
const SCENARIOS = {
  fluids1: {
    id: 'fluids1',
    title: 'The Potassium Problem',
    topic: 'Fluids & electrolytes',
    minutes: '10–15',
    intro: 'It is 0800 on a telemetry unit. You have just taken report on Walter Briggs, 72, admitted last night after three days of vomiting and diarrhea. His home medications were restarted on admission, and seven are waiting for you. Some are safe to give. Some could hurt him.',
    goals: [
      'Connect lab values to medication safety',
      'Decide what to give, and what to hold and call about',
      'Give IV potassium and magnesium safely',
    ],

    chart: {
      name: 'Walter Briggs', age: '72 y, male', room: '418', weight: '68 kg',
      allergy: 'Codeine (hives)', code: 'Full code',
      dx: 'Dehydration and electrolyte imbalance from gastroenteritis',
      history: 'Heart failure, atrial fibrillation, hypertension',
      times: ['0600–0730', '1400'],
      trend: [
        ['Potassium', 'mEq/L', '3.5–5.0', ['2.9', '3.4'], ['L', 'L']],
        ['Magnesium', 'mg/dL', '1.7–2.2', ['1.4', '1.9'], ['L', '']],
        ['Sodium', 'mEq/L', '135–145', ['133', '136'], ['L', '']],
        ['BUN', 'mg/dL', '7–20', ['34', '26'], ['H', 'H']],
        ['Creatinine', 'mg/dL', '0.6–1.2', ['1.3', '1.2'], ['H', '']],
        ['Glucose', 'mg/dL', '70–110', ['104', '101'], ['', '']],
        ['Digoxin level', 'ng/mL', '0.5–2.0', ['1.8', 'not repeated'], ['', '']],
        ['Hemoglobin', 'g/dL', '13.5–17.5', ['14.1', 'not repeated'], ['', '']],
        ['Platelets', 'K/µL', '150–400', ['210', 'not repeated'], ['', '']],
        ['Blood pressure', 'mmHg', '', ['96/58', '112/66'], ['L', '']],
        ['Apical pulse', 'bpm', '60–100', ['58, irregular', '72, irregular'], ['L', 'A']],
        ['Respirations', '/min', '12–20', ['18', '16'], ['', '']],
        ['SpO₂, room air', '%', '95–100', ['96', '97'], ['', '']],
        ['Urine output', 'mL/hr', '34 or more for 68 kg', ['40', '55'], ['', '']],
      ],
      notes: [
        ['Assessment', 'Alert and oriented. Dry mouth, weak, with leg cramps. Nauseated, and says lights look "yellowish" today.'],
        ['Heart and lungs', 'Lungs clear. No edema. Atrial fibrillation on the monitor with flattened T waves and U waves. QTc 490 ms (prolonged).'],
        ['Fluids', 'Weight is down 2.4 kg from his clinic visit last week. Drinking very little.'],
        ['IV access', 'Two peripheral IVs, left and right forearm. Both flush easily. No central line.'],
        ['Bleeding', 'No bleeding or bruising. Stool is negative for blood.'],
      ],
    },

    steps: [
      {
        id: 'priority', type: 'choice', show: 1, time: '0800', label: 'Start of shift',
        story: 'You review the chart before opening the medication drawer.',
        q: 'Which finding needs your attention first?',
        options: [
          'Sodium 133 mEq/L with a dry mouth',
          'Potassium 2.9 mEq/L with U waves on the monitor',
          'BUN 34 mg/dL with a 2.4 kg weight loss',
          'Nausea and poor oral intake',
        ],
        answer: 1,
        why: 'Low potassium is already changing his heart rhythm: flattened T waves and U waves are classic signs. That can become a life-threatening dysrhythmia. The other findings matter, but they are less immediately dangerous.',
      },

      {
        id: 'meds', type: 'meds', show: 1, time: '0815', label: 'Medication pass',
        story: 'Seven orders are due or available. For each one, decide whether to give it or to hold it and call the provider. Then answer the question below it. You can do them in any order and change your answers until you continue.',
        meds: [
          {
            id: 'digoxin', name: 'Digoxin', order: '0.125 mg by mouth, daily', note: 'Home medication. Last dose 0800 yesterday.',
            answer: 'hold', critical: 'Giving digoxin with potassium 2.9, magnesium 1.4 and an apical pulse of 58 could cause a life-threatening dysrhythmia.',
            follow: {
              q: 'What matters most in this decision?',
              options: [
                'His digoxin level of 1.8 is inside the normal range',
                'His atrial fibrillation needs rate control',
                'Low potassium and magnesium, a slow pulse, and yellow-tinted vision',
                'His blood pressure is 96/58',
              ],
              answer: 2,
            },
            why: 'Hold it and call. Low potassium and magnesium make the heart more sensitive to digoxin, so he can be toxic even with a level in the normal range. Nausea, yellow-tinted vision and a pulse below 60 all point that way.',
          },
          {
            id: 'kcl', name: 'Potassium chloride IV', order: '10 mEq in 100 mL, infuse over 1 hour, 4 doses', note: 'New order.',
            answer: 'give',
            follow: { q: 'What pump rate would deliver one dose as ordered?', number: 100, unit: 'mL/hr' },
            why: 'Give it. Potassium 2.9 with ECG changes needs IV replacement, and his urine output shows his kidneys can clear it. 100 mL over 1 hour is 100 mL/hr, which delivers 10 mEq per hour, the usual limit for a peripheral IV. Always use a pump and keep him on the monitor.',
          },
          {
            id: 'furosemide', name: 'Furosemide', order: '40 mg by mouth, daily', note: 'Home medication.',
            answer: 'hold', critical: 'Giving furosemide would pull off more fluid and potassium from a patient who is already short of both.',
            follow: {
              q: 'What matters most in this decision?',
              options: [
                'He is dehydrated, his BP is low, and his potassium is 2.9',
                'His heart failure means he needs a diuretic every day',
                'His urine output is only 40 mL/hr',
                'His codeine allergy',
              ],
              answer: 0,
            },
            why: 'Hold it and call. He has lost fluid, his blood pressure is 96/58, and furosemide wastes more potassium and magnesium. With clear lungs and no edema, he is not fluid overloaded right now. His provider should decide when to restart it.',
          },
          {
            id: 'mag', name: 'Magnesium sulfate IV', order: '2 g in 50 mL, infuse over 2 hours', note: 'New order.',
            answer: 'give',
            follow: { q: 'What pump rate would deliver this as ordered?', number: 25, unit: 'mL/hr' },
            why: 'Give it. Low magnesium makes the kidneys waste potassium, so his potassium will be hard to correct until magnesium is replaced too. 50 mL over 2 hours is 25 mL/hr. Watch blood pressure, respirations and deep tendon reflexes. Weak or absent reflexes are an early warning of too much magnesium.',
          },
          {
            id: 'saline', name: '0.9% sodium chloride IV', order: '75 mL/hr, continuous', note: 'New order.',
            answer: 'give',
            follow: {
              q: 'What matters most in this decision?',
              options: [
                'Any IV fluid is unsafe in heart failure',
                'Creatinine 1.3 means his kidneys cannot handle fluid',
                'Sodium 133 needs a hypertonic solution instead',
                'He has signs of fluid loss, with clear lungs and no edema',
              ],
              answer: 3,
            },
            why: 'Give it. Dry mouth, low BP, high BUN and weight loss all show he needs fluid, and normal saline stays in the bloodstream better than dextrose and water. Heart failure does not rule it out, but it means a modest rate and frequent checks for crackles, edema and shortness of breath.',
          },
          {
            id: 'ondansetron', name: 'Ondansetron IV', order: '4 mg every 8 hours as needed for nausea', note: 'He is nauseated and asks for it.',
            answer: 'hold', critical: 'Ondansetron can lengthen the QT interval further, which raises the risk of torsades de pointes.',
            follow: {
              q: 'What matters most in this decision?',
              options: [
                'He has no allergy to it',
                'His QTc is 490 ms with low potassium and magnesium',
                'His nausea is making his dehydration worse',
                'His respirations are 18',
              ],
              answer: 1,
            },
            why: 'Hold it and call. Ondansetron can prolong the QT interval. His is already prolonged, and low potassium and magnesium add to the risk of a dangerous rhythm. Ask for another option, and report the nausea, since it may be a sign of digoxin toxicity.',
          },
          {
            id: 'apixaban', name: 'Apixaban', order: '5 mg by mouth, twice daily', note: 'Home medication for atrial fibrillation.',
            answer: 'give',
            follow: {
              q: 'What matters most in this decision?',
              options: [
                'He has atrial fibrillation, no bleeding, and stable blood counts',
                'Blood thinners should be held when potassium is low',
                'He needs an INR before every dose',
                'His low BP means he is probably bleeding',
              ],
              answer: 0,
            },
            why: 'Give it. Apixaban prevents stroke from atrial fibrillation, and missing doses raises that risk. He has no bleeding, and his hemoglobin and platelets are normal. Apixaban does not need INR checks. Not every medication is a trap.',
          },
        ],
      },

      {
        id: 'sbar', type: 'choice', show: 1, time: '0830', label: 'Calling the provider',
        story: 'You call about the medications you are concerned about.',
        q: 'Which message gives the provider what they need?',
        options: [
          '"Mr. Briggs in 418 doesn\'t look great and his labs are off. Could you come see him when you have time?"',
          '"Mr. Briggs has a digoxin level of 1.8, which is normal, but he\'s nauseated. Can he have something for it?"',
          '"Mr. Briggs is dehydrated, with a BP of 96/58 and a BUN of 34. Can we increase his fluids to 250 mL an hour?"',
          '"Mr. Briggs has potassium 2.9, magnesium 1.4, pulse 58, QTc 490, nausea and yellow vision. I\'m worried about digoxin toxicity. I\'m holding digoxin, furosemide and ondansetron. Do you agree, and would you like a 12-lead ECG?"',
        ],
        answer: 3,
        why: 'It gives the key numbers, says what you think is happening, and makes a clear request. That is SBAR. The first is too vague, the second misses the danger behind a "normal" level, and the third asks for a fast rate that could overload a patient with heart failure.',
      },

      {
        id: 'burning', type: 'choice', show: 1, time: '0930', label: 'During the infusion',
        story: 'The provider agrees with holding all three medications and orders an ECG. The second potassium dose is now running. Mr. Briggs calls out: "My arm is burning where that IV is."',
        q: 'What do you do first?',
        options: [
          'Pause the infusion and check the IV site',
          'Tell him burning is expected and will pass',
          'Place a warm pack and keep the infusion running',
          'Speed up the infusion so it finishes sooner',
        ],
        answer: 0,
        why: 'Pause and look. Potassium irritates veins, but burning can also mean it is leaking into the tissue, which can cause serious injury. If the site is swollen, cool or tight, stop and restart elsewhere. If it looks healthy, ask about a slower rate or a more dilute bag.',
      },

      {
        id: 'push', type: 'choice', show: 1, time: '1015', label: 'A rushed order',
        story: 'A covering provider stops at the desk in a hurry: "His potassium is still low? Just give him 20 mEq IV push now and let\'s get it over with."',
        q: 'What is your best response?',
        options: [
          'Give it slowly over 5 minutes with the monitor on',
          'Dilute it in 10 mL of saline, then push it',
          'Do not give it. Say that IV potassium is never pushed, and keep the infusion going',
          'Ask another nurse to give it so there is a second check',
        ],
        answer: 2,
        critical: 'IV push potassium can stop the heart. It is never given this way, no matter who orders it.',
        why: 'IV potassium is never given by push, because it can cause cardiac arrest. Diluting it a little or pushing it slowly does not make it safe. Speak up clearly, continue the ordered infusion, and use your chain of command if you are pressured.',
      },

      {
        id: 'recheck', type: 'choice', show: 2, time: '1400', label: 'New results',
        story: 'All four potassium doses and the magnesium are in. Mr. Briggs feels better: no cramps and less nausea. The 1400 results are now in his chart.',
        q: 'His daughter asks if he can have his heart pill now. What do you do?',
        options: [
          'Give the digoxin, since his pulse is now above 60',
          'Keep holding it, and report the new results to the provider',
          'Give the digoxin, since his magnesium is back to normal',
          'Give half the dose now and half this evening',
        ],
        answer: 1,
        why: 'He is improving, but potassium 3.4 is still below normal and the digoxin level has not been repeated. Restarting it is the provider\'s decision. Report the trend, and ask about more potassium and a repeat level. Nurses never change a dose on their own.',
      },

      {
        id: 'teach', type: 'choice', show: 2, time: 'Next day', label: 'Getting ready for home',
        story: 'Mr. Briggs is going home. His provider has restarted digoxin and furosemide, and you review the plan with him.',
        q: 'Which statement tells you he needs more teaching?',
        options: [
          '"I\'ll call if I start vomiting or have diarrhea again."',
          '"I\'ll check my pulse before I take my digoxin."',
          '"If I see yellow halos or feel sick to my stomach, I\'ll call."',
          '"If I miss a digoxin pill, I\'ll take two the next day."',
        ],
        answer: 3,
        why: 'Doubling digoxin can cause toxicity, because the safe range is narrow. He should follow his provider\'s instructions for missed doses and never double up. The other three statements show he understands when to check and when to call.',
      },
    ],

    takeaways: [
      'A "normal" digoxin level does not rule out toxicity when potassium or magnesium is low.',
      'Replace magnesium along with potassium, or the potassium will not stay up.',
      'IV potassium: always diluted, always on a pump, never pushed. Usually no faster than 10 mEq per hour through a peripheral IV.',
      'Check urine output before giving potassium.',
      'Low potassium and a long QT interval make ondansetron risky.',
      'Improving is not the same as normal. Check the actual number.',
    ],
  },
};
