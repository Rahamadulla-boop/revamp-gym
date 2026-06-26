/* ==========================================================================
   REVAMP FITNESS & WELLNESS - BMI CALCULATOR MODULE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  setupBMICalculator();
});

function setupBMICalculator() {
  const genderOptions = document.querySelectorAll('.gender-option');
  const bmiForm = document.getElementById('bmi-form');
  const resultCard = document.getElementById('bmi-result-card');

  if (!bmiForm || !resultCard) return;

  let selectedGender = 'male';

  // Gender Selection Toggles
  genderOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      genderOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedGender = opt.getAttribute('data-gender');
    });
  });

  // Handle Form Submission
  bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const age = parseInt(document.getElementById('bmi-age').value);
    const heightCm = parseFloat(document.getElementById('bmi-height').value);
    const weightKg = parseFloat(document.getElementById('bmi-weight').value);

    if (isNaN(age) || isNaN(heightCm) || isNaN(weightKg) || heightCm <= 0 || weightKg <= 0) {
      alert("Please enter valid height and weight values.");
      return;
    }

    // Math: BMI = Weight (kg) / Height^2 (m^2)
    const heightM = heightCm / 100;
    const bmiVal = (weightKg / (heightM * heightM)).toFixed(1);
    const bmiFloat = parseFloat(bmiVal);

    // Calculate Ideal Weight Range (BMI 18.5 - 24.9)
    const idealMin = (18.5 * heightM * heightM).toFixed(1);
    const idealMax = (24.9 * heightM * heightM).toFixed(1);

    // Evaluate health bracket
    let status = '';
    let statusClass = '';
    let description = '';

    if (bmiFloat < 18.5) {
      status = 'Underweight';
      statusClass = 'status-underweight';
      description = 'You are in the underweight category. Focus on building lean muscle mass through structured strength training and eating a nutrient-rich, high-protein calorie surplus diet.';
    } else if (bmiFloat >= 18.5 && bmiFloat <= 24.9) {
      status = 'Normal Weight';
      statusClass = 'status-normal';
      description = 'Congratulations! Your BMI is in the healthy range. Maintain this excellent state with regular gym sessions, compound lifts, and a balanced macronutrient diet plan.';
    } else if (bmiFloat >= 25.0 && bmiFloat <= 29.9) {
      status = 'Overweight';
      statusClass = 'status-overweight';
      description = 'You are in the overweight range. To shed excess body fat, we recommend combining regular high-intensity cardio, progressive weightlifting, and a slight caloric deficit.';
    } else {
      status = 'Obese';
      statusClass = 'status-obese';
      description = 'Your BMI is in the obese range. We strongly recommend a structured body recomposition program under expert coaching at Revamp to mitigate cardiovascular health risks.';
    }

    // Hydrate result card
    const valEl = resultCard.querySelector('.bmi-val');
    const statusEl = resultCard.querySelector('.bmi-status');
    const descEl = resultCard.querySelector('.bmi-desc');
    const idealRangeEl = resultCard.querySelector('.js-bmi-ideal-range');

    if (valEl) valEl.textContent = bmiVal;
    if (statusEl) {
      statusEl.textContent = status;
      statusEl.className = 'bmi-status ' + statusClass;
    }
    if (descEl) descEl.textContent = description;
    if (idealRangeEl) {
      idealRangeEl.innerHTML = `Your Ideal Weight Range: <strong>${idealMin} Kg - ${idealMax} Kg</strong>`;
    }

    // Show result card with a smooth fade
    resultCard.style.display = 'flex';
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
