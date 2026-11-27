// LICENCE -----------------------------------------------------------------------------

// Copyright 2024-2026 - Maude Tagand & Dominique Muller

// Study 3 (SPPS), pilot
// Goal: check that dP = +.25 is in the useful range for the bidirectional slider
// (preregistered window: 60% to 90% of responses > 0)
// Based on Experiment_study4.js (E4). Changes from E4:
// - contingency is now a parameter (24 patients per arm, 36 recoveries out of 48)
// - one-step-uni removed; the pilot only runs one-step-bi
// - browser check fixed (operator precedence, "<p>" typo)
// - images preloaded
// - DataPipe plugin pinned to 0.4.0 in index.html (last version for jsPsych 7)

// ⚠️ BEFORE LAUNCH: fill in PROLIFIC_COMPLETION_CODE below
const DATAPIPE_EXPERIMENT_ID = "18m6aaFsV8jT";   // DataPipe experiment of the pilot (Zenodo storage)
const PROLIFIC_COMPLETION_CODE = "C4B65VYL";     // from the new Prolific study

// Initialize jsPsych -----------------------------------------------------------------
var jsPsych = initJsPsych({
});

// Conditions ---------------------------------------------------------------------------
// Number of recovered patients out of 24 in each arm. Total stays at 36/48 (density .75).
var N_PER_ARM = 24;
var CONTINGENCIES = {
  "null":   {med_recovered: 18, pla_recovered: 18},  // dP = 0
  "pos167": {med_recovered: 20, pla_recovered: 16},  // dP = +.167 (fallback if ceiling)
  "pos25":  {med_recovered: 21, pla_recovered: 15},  // dP = +.25  (pilot)
  "pos333": {med_recovered: 22, pla_recovered: 14}   // dP = +.333 (fallback if too hard)
};

// Pilot cell: one-step-bi at dP = +.25.
// FOR TESTING ONLY, both can be changed in the URL, e.g. index.html?measure=two-step&dp=null
var condition = jsPsych.data.getURLVariable('measure') || "one-step-bi";
var contingency = jsPsych.data.getURLVariable('dp') || "pos25";
var conditions_ok = ["one-step-bi", "two-step"].includes(condition) &&
                    CONTINGENCIES.hasOwnProperty(contingency);

var med_recovered = conditions_ok ? CONTINGENCIES[contingency].med_recovered : null;
var pla_recovered = conditions_ok ? CONTINGENCIES[contingency].pla_recovered : null;
var dp_value = conditions_ok ? (med_recovered - pla_recovered) / N_PER_ARM : null;

// Browser exclusion ------------------------------------------------------------------
var browser_check = {
  type: jsPsychBrowserCheck,
  inclusion_function: (data) => {
    return (data.browser === 'firefox' || data.browser === 'chrome') && data.mobile === false
  },
  exclusion_message: (data) => {
    if(data.mobile){
      return "<p>You must use a desktop/laptop computer to participate in this experiment.</p>";
    } else if (data.browser !== 'firefox' && data.browser !== 'chrome'){
      return "<p>You must use Chrome or Firefox to complete this experiment.</p>"+
             "<p>If you would like to take part in our study, please copy and paste the experiment link into one of the compatible browsers.</p>";
    }
  }
}

var preload = {
  type: jsPsychPreload,
  images: ["jspsych/img/sickpeople.jpg", "jspsych/img/healthypeople.jpg", "jspsych/img/pilule.png"]
}

// Create Timeline --------------------------------------------------------------------------
var timeline = [];

// Welcome
var welcome = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<h1 class ='custom-title'>Welcome</h1>" +
    "<p class='instructions'>Thank you for taking part in this survey. <b> Please note that you can only participate from a computer.</b> </p>" +
    "<p class='instructions'>We are going to ask you to imagine you are a medical researcher who wants to test the effectiveness of a medicine against a fictitious disease. " +
    "Your task will be to give your opinion on the effectiveness of this medicine.</p>" +
    "<p class='instructions'>If you have any question related to this research, please " +
    "send a message on Prolific. </p>" +

    "<p class = 'continue-instructions'>Click <strong>Continue</strong> to start the study.</p>",
  choices: ['Continue']
};

var consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
  "<h1 class ='custom-title'> Informed consent </h1>" +
    "<p class='instructions'>By clicking below to start the study, you recognize that:</p>" +
      "<ul class='instructions'>" +
        "<li>You know you can stop your participation at any time, without having to justify yourself. " +
        "However, keep in mind that you have to complete the whole study in order to be paid.</li>" +
        "<li>You know you can contact our team for any questions or dissatisfaction related to your " +
        "participation in the research via Prolific.</li>" +
        "<li>You know the data collected will be strictly confidential and it will be impossible for " +
        "any unauthorized third party to identify you.</li>" +
        "<li>Please note that there will be one or several questions to check that you read instructions carefully. " +
        "If you do not answer this or these (very simple) questions correctly, you might not be paid. " +
        "<li>You must be over 18 to participate. " +
      "</ul>" +
    "<p class='instructions'>By clicking on the \"I confirm\" button, you give your free and informed consent to participate " +
    "in this research.</p>",
  choices: ['I confirm']
};

var consigne = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
  "<p class= 'instructions_questionnary bold'>Please read these instructions very carefully.</p>" +
  "<p class= 'instructions_questionnary'>Imagine you are a medical researcher looking for a cure for a (fictional) disease called the Vonne syndrome. " +
  "You just found a medicine that you think could work and your role will be to determine whether this medicine is effective or not. " +
  "<p class= 'instructions_questionnary'>To do so, you will see patients suffering from the disease one by one, and depending on the instructions, you will have to give them either the medicine or the placebo, " +
  "that is to say a pill that resembles the medicine, but does not contain any substance affecting health (it is generally with this type of pill that a medicine is compared to in order to judge its effectiveness).</p>" +
  "<p class= 'instructions_questionnary'>You will test a certain number of patients to determine the effectiveness of the medicine.</p>",
  choices: ['I have read carefully and I can start the study']
};

// Patients ------------------------------------------------------------------------------
// One arm = N_PER_ARM patients, n_recovered of whom recover, in random order
// (same trial structure as E4, where each arm was 4 trial types x 6 in random order)
function make_arm(pilule, n_recovered) {
  var arm = [];
  for (var i = 0; i < N_PER_ARM; i++) {
    var recovered = i < n_recovered;
    arm.push({
      pilule: pilule,
      correct_button: pilule === "medicine" ? 0 : 1,
      diagnostic: recovered ? "recovered" : "not recovered",
      image: recovered ? "jspsych/img/healthypeople.jpg" : "jspsych/img/sickpeople.jpg",
      med_score: pilule === "medicine" ? (recovered ? 1 : -1) : 0,
      pla_score: pilule === "placebo" ? (recovered ? 1 : -1) : 0
    });
  }
  return jsPsych.randomization.shuffle(arm);
}

//medicine_high means the "medicine better" button will be above
var button_randomization = jsPsych.randomization.sampleWithoutReplacement(["medicine_high", "medicine_low"], 1)[0]

var medicine_randomization = conditions_ok ? make_arm("medicine", med_recovered) : [];
var placebo_randomization = conditions_ok ? make_arm("placebo", pla_recovered) : [];

var order_randomization = jsPsych.randomization.sampleWithoutReplacement(["medicine_first", "placebo_first"], 1)[0]
var stim_randomization = [];

var total = medicine_randomization.length; // sauvegarder la longueur avant la boucle
for (var i = 0; i < total; i++) {
  if (order_randomization == "medicine_first"){
    stim_randomization.push(medicine_randomization.pop(), placebo_randomization.pop());
  } else if (order_randomization == "placebo_first"){
    stim_randomization.push(placebo_randomization.pop(), medicine_randomization.pop());
  }
}

// Check of the contingency actually presented (see the browser console when testing)
var check = {med_R: 0, med_NR: 0, pla_R: 0, pla_NR: 0};
stim_randomization.forEach(function(s){
  var key = (s.pilule === "medicine" ? "med_" : "pla_") + (s.diagnostic === "recovered" ? "R" : "NR");
  check[key]++;
});
console.log("condition:", condition, "| contingency:", contingency, "| dP:", dp_value,
            "| order:", order_randomization, "| counts:", check);

var pilule_given = {
  type : jsPsychImageButtonResponse,
  stimulus: "jspsych/img/sickpeople.jpg",
  stimulus_width: 250,
  choices: [
    `<div class='choice-container'><img style='width: 100px;' src='jspsych/img/pilule.png'><div class='choice-text'>Medicine</div></div>`,
    `<div class='choice-container'><img style='width: 100px;' src='jspsych/img/pilule.png'><div class='choice-text'>Placebo</div></div>`
    ],
  prompt: function() {
  return `<p class='instructions'>You give the ${jsPsych.timelineVariable('pilule')} to the patient.</p>`
  }
}

var loop_pilule = {
  timeline: [pilule_given],
  loop_function: function(){
    var last_trial = jsPsych.data.get().last().values()[0];
    var response = last_trial.response;
    var correct_button = jsPsych.timelineVariable('correct_button');
    if (response == correct_button){
      return false;
    } else {
      jsPsych.data.get().last().addToAll({valid: false}); // ← marque l'essai comme invalide
      return true;
    }
  }
}

var feedback = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function(){
    return `
    <img style= 'width: 250px;' src="${jsPsych.timelineVariable('image')}"></img>
    <p class='instructions'>The patient has ${jsPsych.timelineVariable('diagnostic')}!</p>`;
  },
  choices: ['Continue'],
}

var fastResponses = 0;  // Counter for quick responses
var maxFastResponses = 3;  // Number of warnings before a stronger message

var procedure_testing = {
  timeline: [loop_pilule, feedback],
  timeline_variables: stim_randomization,
  data: {
    pilule: jsPsych.timelineVariable('pilule'),
    diagnostic: jsPsych.timelineVariable('diagnostic'),
    med_score: jsPsych.timelineVariable('med_score'),
    pla_score: jsPsych.timelineVariable('pla_score')
  },
  on_finish: function(data) {
    let reactionTime = data.rt;  // Get response time in milliseconds
    let attentionThreshold = 450;  // Define threshold (e.g., 500ms)

    if (reactionTime < attentionThreshold) {
      fastResponses++;  // Increment counter for fast responses

      if (fastResponses >= maxFastResponses) {
        alert("You have responded too quickly multiple times. Please slow down and pay more attention to what happens to the patients.");
      } else {
        alert("You are going too quickly. Please take a little more time.");
      }
    }
  }
};


//question croyances (two-step only; not used in the pilot)
var question = {
  type: jsPsychSurveyMultiChoice,
  data: {task: "judgment"},
  questions: [
    {
      prompt: "<p>On the basis of the information you have gathered, you think that patients are:</p>",
      options: function(){if (button_randomization == "medicine_high"){
        return [
          "more likely to recover after receiving the medicine",
          "equally likely to recover after receiving the medicine or the placebo",
          "more likely to recover after receiving the placebo"
          ];
      } else if (button_randomization == "medicine_low"){
        return [
          "more likely to recover after receiving the placebo",
          "equally likely to recover after receiving the medicine or the placebo",
          "more likely to recover after receiving the medicine"
        ];
      } else {
        return "<p>Erreur : réponse inattendue.</p>";
      }
    },
    required: true // This makes the question required
  }
]
}

var slider = {
  type: jsPsychHtmlSliderResponse,
  data: {task: condition === "two-step" ? "magnitude" : "judgment"},
  slider_start: condition === "two-step" ? 1 : 0,  // le 0 reste au centre pour single-step
  require_movement: true,
  min: condition === "two-step" ? 1 : -100,
  max: 100,
  step: 1,
labels: function() {
  if (condition === "two-step") {
    return ['1<br>Slightly more likely', '50<br>Moderately more likely', '100<br>Much more likely'];
  } else { // one-step-bi
    if (button_randomization === "medicine_high") {
      return [
        '-100<br>much more likely to recover<br>after receiving the placebo',
        '0<br>equally likely to recover<br>after receiving the medicine or the placebo',
        '100<br>much more likely to recover<br>after receiving the medicine'
      ];
    } else {
      return [
        '-100<br>much more likely to recover<br>after receiving the medicine',
        '0<br>equally likely to recover<br>after receiving the medicine or the placebo',
        '100<br>much more likely to recover<br>after receiving the placebo'
      ];
    }
  }
},

stimulus: function() {
  var questionText = "";
  if (condition === "two-step") {
    var response = jsPsych.data.get().last().values()[0].response.Q0;
    if (response == "more likely to recover after receiving the medicine") {
      questionText = "<p class='instructions'>You just said patients are more likely to recover after receiving the medicine than the placebo.<br>" +
      "To be more specific, how much more likely do you think patients are to recover with the medicine than with the placebo?</p>";
    } else if (response == "more likely to recover after receiving the placebo") {
      questionText = "<p class='instructions'>You just said patients are more likely to recover after receiving the placebo than the medicine.<br>" +
      "To be more specific, how much more likely do you think patients are to recover with the placebo than with the medicine?</p>";
    } else {
      questionText = "Erreur : réponse inattendue." + response;
    }
  } else { // one-step-bi
    questionText = "<p class='instructions'>On the basis of the information you have gathered, you think that patients are:</p>";
  }

    // Only return the question text here
    return `
        <p style="margin-bottom: 1px;">${questionText}</p>
        <p style="font-size: 16px;">(Your current answer: <strong><span id="answer-display">1</span></strong>)</p>`;
  },
  slider_width: 700 , // Keep this as is to control slider size

  on_load: function() {
    let slider = document.getElementById("jspsych-html-slider-response-response");
    let display = document.getElementById("answer-display");

    // Hide the answer display initially
    display.style.visibility = "hidden";

    // Function to update display
    function updateDisplay() {
      display.innerText = slider.value;  // ✅ Correctly update displayed value
      display.style.visibility = "visible"; // ✅ Make it appear after interaction
    }

    // ✅ Trigger on both "input" (move) and "click" (first selection)
    slider.addEventListener("input", updateDisplay);
    slider.addEventListener("click", updateDisplay);
  },

on_finish: function(data) {
  if (condition === "one-step-bi" && button_randomization === "medicine_low") {
    data.response = data.response * -1;
  }
}
};

var conditional_slider = {
  timeline: [slider],
  conditional_function: function() {
    var response = jsPsych.data.get().last().values()[0].response.Q0;
    if (response == "equally likely to recover after receiving the medicine or the placebo") {
      return false;
    } else {
      return true;
    }
  }
};

//question certitude
var confidence = {
  type: jsPsychHtmlSliderResponse,
  slider_start: 0,
  require_movement: true,
  labels: ['0<br>Not at all sure', '100<br>Very sure'],
  stimulus: `<p>Please indicate how sure you are of your answer on a scale from 0 (not at all sure) to 100 (very sure).</p>`
}


//Attention check
var attention_check = {
  type: jsPsychSurveyText,
  questions: [
    {
      prompt: "<p class='instructions_questionnary'>This question is here to check that you read the instructions carefully. On this page, we will ask you only one question, but you will not answer it. Instead, just write the word \u0022baguette\u0022. </p>" +
              "<p class='instructions_questionnary'>What is your favorite color?</p>",
      name: 'attention_check',
      required: true
    }
  ],
  button_label: 'Continue',
}

var instruction_demographic_questionnary = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<p class='instructions_questionnary'>You are nearly at the end of this experiment, please answer this last set of questions about yourself.</p>",
    choices: ['Continue']
};

var genre = {
  type: jsPsychSurveyMultiChoice,
  questions: [
    {
      prompt: "<p class='instructions_questionnary'>What gender do you identify as?</p>",
      options: ["Woman", "Man", "Non-binary", "Other"],
      name: 'genre',
      required: true,
      horizontal: true
    }
  ],
  required_error: "Please, answer all questions.",
  button_label: 'Continue'
}

var age = {
  type: jsPsychSurveyText,
  questions: [
    {
      prompt: "<p class='instructions_questionnary'>How old are you? (in year, just a number, for instance 32)</p>",
      placeholder: 'XX',
      name: 'age',
      required: true
    }
  ],
  required_error: "Please, answer all questions.",
  button_label: 'Continue'
}

var comment = {
  type: jsPsychSurveyText,
  questions: [
    {
      prompt: "<p class='instructions'>Do you have any comments about the study?</p>",
      name: 'comment',
      rows: 5
    }
  ],
  required_error: "Please, answer all questions.",
  button_label: 'Continue'
}

var waiting_demand = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
  "<p class='instructions'>You have now finished answering all the questions. " +
  "After clicking <strong>continue</strong>, the data will be saved while loading. " +
  "<strong>Please wait until the next page appears to exit.</strong> " +
  "Otherwise, we will have no proof that you have completed the study and won't be able to pay you</p>",
  choices: ['Continue']
}


//prolific ----------------------------------------------------------------------------------
var prolific = {
  type: jsPsychHtmlKeyboardResponse,
  stimulus: "<p class='instructions'>You have finished the last task. Thanks for participating!</p>"+
  "<p class='instructions'>Please wait a moment, you will automatically be redirected to prolific.</p>",
  trial_duration: 3000,
  choices: "NO_KEYS",
  on_finish: function(){
  window.location.href = "https://app.prolific.com/submissions/complete?cc=" + PROLIFIC_COMPLETION_CODE;
  }
}
var prolific_id = jsPsych.data.getURLVariable('PROLIFIC_PID');
var study_id = jsPsych.data.getURLVariable('STUDY_ID');
var session_id = jsPsych.data.getURLVariable('SESSION_ID');

//Save data ---------------------------------------------------------------------------------
const subject_id = jsPsych.randomization.randomID(10);
const filename = `${subject_id}.csv`;

jsPsych.data.addProperties({
  study: "SPPS3_pilot",
  subject_id: subject_id,
  prolific_id: prolific_id,
  study_id: study_id,
  session_id: session_id,
  stim_randomization: stim_randomization,
  button_randomization: button_randomization,
  order_randomization: order_randomization,
  condition: condition, // Save the condition (measure)
  contingency: contingency,
  dp: dp_value,
  med_recovered: med_recovered,
  pla_recovered: pla_recovered
})

var save_data = {
  type: jsPsychPipe,
  action: "save",
  experiment_id: DATAPIPE_EXPERIMENT_ID,
  filename: filename,
  data_string: ()=>jsPsych.data.get().csv()
}

timeline.push(
  browser_check,
  preload,
  welcome,
  consent,
  consigne,
  procedure_testing
);

// Add conditionally chosen timeline
if (condition === "two-step") {
  timeline.push(question, conditional_slider);
} else {
  timeline.push(slider); // one-step-bi
}

// Add the remaining trials
timeline.push(
  confidence,
  attention_check,
  instruction_demographic_questionnary,
  genre,
  age,
  comment,
  waiting_demand,
  save_data,
  prolific
);

// Run the experiment
if (conditions_ok) {
  jsPsych.run(timeline);
} else {
  document.body.innerHTML = "<p>Configuration error: unknown measure or dp in the URL (" +
    condition + ", " + contingency + ").</p>";
}
