// elements
const flames = document.querySelectorAll('.flame');
const cake = document.getElementById('cake');
const envelopeSection = document.getElementById('envelope-section');
const envelope = document.getElementById('envelope');
const openBtn = document.getElementById('open-btn');
const closeBtn = document.getElementById('close-btn');
const heartsContainer = document.getElementById('hearts-container');
const testBlowBtn = document.getElementById('test-blow-btn');

let heartsInterval = null;

// microphone detection (Web Audio API)
async function initMicrophone() {
  try {
    // request mic
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    source.connect(analyser);
    analyser.fftSize = 256;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    function detectBlow(){
      analyser.getByteFrequencyData(dataArray);
      // compute simple volume
      let sum = 0;
      for (let i=0;i<dataArray.length;i++){ sum += dataArray[i]; }
      const volume = sum / dataArray.length;

      // sensitivity: you can tweak this number (22-35)
      if (volume > 30) {
        // extinguish flames visually
        flames.forEach(f => f.style.display = 'none');

        // after small delay hide cake and reveal envelope + OPEN button
        setTimeout(() => {
          cake.style.display = 'none';
          envelopeSection.classList.remove('hidden');
        }, 900);
      } else {
        requestAnimationFrame(detectBlow);
      }
    }
    detectBlow();
  } catch (err) {
    // microphone not available (likely because page is opened via file:// or not secure)
    console.warn('Mic unavailable:', err);
    // show simulate button so user can test locally
    testBlowBtn.classList.remove('hidden');
  }
}

// simulate blow (useful when testing from file://)
function simulateBlow(){
  flames.forEach(f => f.style.display = 'none');
  setTimeout(() => {
    cake.style.display = 'none';
    envelopeSection.classList.remove('hidden');
  }, 600);
}

// open envelope -> reveal letter and start hearts
function startHearts(){
  if (heartsInterval) return;
  heartsInterval = setInterval(()=> {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.innerText = '💙';
    heart.style.left = Math.random()*100 + 'vw';
    heart.style.fontSize = (18 + Math.random()*26) + 'px';
    heart.style.animationDuration = (3 + Math.random()*3) + 's';
    heartsContainer.appendChild(heart);
    setTimeout(()=> heart.remove(), 7000);
  }, 420);
}

openBtn.addEventListener('click', ()=>{
  envelope.classList.add('open');
  envelope.setAttribute('aria-hidden','false');
  openBtn.classList.add('hidden');
  closeBtn.classList.remove('hidden');
  startHearts();
});

closeBtn.addEventListener('click', ()=>{
  envelope.classList.remove('open');
  envelope.setAttribute('aria-hidden','true');
  closeBtn.classList.add('hidden');
  openBtn.classList.remove('hidden');
  // stop hearts
  clearInterval(heartsInterval);
  heartsInterval = null;
});

testBlowBtn.addEventListener('click', simulateBlow);

// start mic
initMicrophone();
