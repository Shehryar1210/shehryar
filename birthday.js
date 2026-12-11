const $ = (selector) => document.querySelector(selector);
const birthdayCode = '0413'; // Change this to your preferred four digit code.
const music = $('#birthdayMusic');
const musicBtn = $('#musicBtn');

// A small sunflower follows the reader's progress through the birthday page.
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('role', 'progressbar');
progress.setAttribute('aria-label', 'Page reading progress');
progress.setAttribute('aria-valuemin', '0');
progress.setAttribute('aria-valuemax', '100');
progress.innerHTML = '<span></span><b aria-hidden="true">🌻</b>';
document.body.append(progress);
const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  const percent = scrollable > 0 ? Math.round((scrollY / scrollable) * 100) : 0;
  progress.setAttribute('aria-valuenow', String(percent));
  progress.querySelector('span').style.width = `${percent}%`;
  progress.querySelector('b').style.left = `${percent}%`;
};
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress);
updateProgress();

$('#personName').textContent = 'Jana';
const codeInputs = Array.from(document.querySelectorAll('.code-digit'));
function fillCodeInputs(value, startIndex = 0) {
  const digits = value.replace(/\D/g, '').slice(0, codeInputs.length - startIndex);
  digits.split('').forEach((digit, offset) => {
    codeInputs[startIndex + offset].value = digit;
  });
  if (digits.length) {
    codeInputs[Math.min(startIndex + digits.length, codeInputs.length - 1)].focus();
  }
}
codeInputs.forEach((input, index) => {
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '');
    if (!digits) {
      input.value = '';
      return;
    }
    fillCodeInputs(digits, index);
  });
  input.addEventListener('paste', (event) => {
    event.preventDefault();
    fillCodeInputs(event.clipboardData.getData('text'), index);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace' && !input.value && index > 0) {
      codeInputs[index - 1].focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      codeInputs[index - 1].focus();
    } else if (event.key === 'ArrowRight' && index < codeInputs.length - 1) {
      codeInputs[index + 1].focus();
    }
  });
});
const heroLoveLine = document.createElement('p');
const loadingMessages = [
  'Someone special has arrived....',
  'Loading memories.....',
  'Collecting smiles.....',
  'Preparing surprise......'
];
const loadingLines = loadingMessages.map(() => {
  const line = document.createElement('span');
  line.className = 'hero-loading-line';
  heroLoveLine.append(line);
  return line;
});
heroLoveLine.className = 'hero-love-line';
heroLoveLine.setAttribute('aria-label', loadingMessages.join(' '));
document.querySelector('.hero h1').before(heroLoveLine);
function typeHeroLoveLine() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    loadingLines.forEach((line, index) => { line.textContent = loadingMessages[index]; });
    return;
  }
  heroLoveLine.classList.add('is-typing');
  const typeLine = (lineIndex, characterIndex) => {
    const message = loadingMessages[lineIndex];
    if (characterIndex >= message.length) {
      if (lineIndex < loadingMessages.length - 1) {
        window.setTimeout(() => typeLine(lineIndex + 1, 0), 250);
        return;
      }
      heroLoveLine.classList.remove('is-typing');
      return;
    }
    loadingLines[lineIndex].textContent += message[characterIndex];
    window.setTimeout(() => typeLine(lineIndex, characterIndex + 1), 30);
  };
  typeLine(0, 0);
}
$('#codeForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const code = codeInputs.map((input) => input.value).join('');
  const hint = $('#codeHint');
  if (!/^\d{4}$/.test(code)) {
    hint.textContent = 'Please enter exactly 4 numbers.';
    const firstEmptyInput = codeInputs.find((input) => !input.value);
    if (firstEmptyInput) firstEmptyInput.focus();
    return;
  }
  if (code !== birthdayCode) {
    hint.textContent = 'That code does not match. Try again.';
    codeInputs.forEach((input) => { input.value = ''; });
    codeInputs[0].focus();
    return;
  }
  $('#welcome').classList.add('hidden');
  $('#birthday').classList.remove('hidden');
  musicBtn.classList.remove('hidden');
  musicBtn.textContent = '▶';
  musicBtn.setAttribute('aria-label', 'Play birthday music');
  typeHeroLoveLine();
  confetti();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
musicBtn.addEventListener('click', () => {
  if (music.paused) music.play().then(syncSongControls).catch(() => { musicBtn.title = 'Add music/birthday.mp3 to enable music.'; });
  else music.pause();
});
const playlistSpeaker = document.createElement('div');
playlistSpeaker.className = 'playlist-speaker';
playlistSpeaker.setAttribute('role', 'img');
playlistSpeaker.setAttribute('aria-label', 'Music is paused');
playlistSpeaker.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="56" fill="currentColor" opacity=".12"></circle><circle class="speaker-wave speaker-wave-one" cx="64" cy="64" r="45"></circle><circle class="speaker-wave speaker-wave-two" cx="64" cy="64" r="53"></circle><circle cx="64" cy="64" r="39" fill="currentColor"></circle><circle cx="64" cy="64" r="32" fill="var(--green)"></circle><circle cx="64" cy="64" r="25" fill="var(--cream)"></circle><circle cx="64" cy="64" r="16" fill="var(--rose)"></circle><circle cx="64" cy="64" r="8" fill="var(--gold)"></circle></svg>';
document.querySelector('.playlist-section').prepend(playlistSpeaker);
const songButtons = document.querySelectorAll('.song-play:not(:disabled)');
function syncSongControls() {
  const playing = !music.paused;
  playlistSpeaker.classList.toggle('is-playing', playing);
  playlistSpeaker.setAttribute('aria-label', playing ? 'Music is playing' : 'Music is paused');
  musicBtn.textContent = playing ? '♫' : '▶';
  musicBtn.setAttribute('aria-label', playing ? 'Pause birthday music' : 'Play birthday music');
  songButtons.forEach((button) => {
    const active = playing && music.currentSrc === new URL(button.dataset.song, document.baseURI).href;
    button.innerHTML = `${active ? 'Ⅱ' : '▶'} <span>${active ? 'Pause' : 'Play'}</span>`;
    button.setAttribute('aria-label', `${active ? 'Pause' : 'Play'} ${button.dataset.title}`);
  });
}
music.addEventListener('play', syncSongControls);
music.addEventListener('pause', syncSongControls);
music.addEventListener('ended', syncSongControls);
songButtons.forEach((button) => button.addEventListener('click', () => {
  if (!music.paused && music.currentSrc === new URL(button.dataset.song, document.baseURI).href) {
    music.pause();
    $('#playlistStatus').textContent = `Paused: ${button.dataset.title}`;
    return;
  }
  music.src = button.dataset.song;
  music.play().then(() => {
    $('#playlistStatus').textContent = `Now playing: ${button.dataset.title}`;
    syncSongControls();
  }).catch(() => {
    $('#playlistStatus').textContent = 'The song could not be played. Please check the audio file.';
  });
}));

$('#blowBtn').addEventListener('click', (event) => {
  document.querySelectorAll('.flame').forEach((flame) => { flame.style.display = 'none'; });
  $('#cakeMessage').textContent = 'Your wish is on its way to the sun! 💛';
  event.currentTarget.textContent = 'Wish made!';
  event.currentTarget.disabled = true;
  confetti();
});
function typeBirthdayWish() {
  const parts = Array.from(document.querySelectorAll('.birthday-wish-copy h2, .birthday-wish-copy p'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const messages = parts.map((part) => Array.from(part.textContent));
  parts.forEach((part) => { part.textContent = ''; });
  let partIndex = 0;
  let characterIndex = 0;
  const typeNext = () => {
    if (partIndex >= parts.length) return;
    const part = parts[partIndex];
    const message = messages[partIndex];
    part.classList.add('is-typing');
    const character = message[characterIndex];
    part.textContent += character;
    characterIndex++;
    if (characterIndex >= message.length) {
      part.classList.remove('is-typing');
      partIndex++;
      characterIndex = 0;
      if (partIndex < parts.length) {
        window.setTimeout(typeNext, 220);
        return;
      }
      return;
    }
    const pause = /[,.!?]/.test(character) ? 110 : 24;
    window.setTimeout(typeNext, pause);
  };
  typeNext();
}
$('#surpriseBtn').addEventListener('click', (event) => {
  $('#secretMessage').classList.remove('hidden');
  event.currentTarget.textContent = 'Your birthday wish is open';
  event.currentTarget.disabled = true;
  typeBirthdayWish();
  confetti();
});
let sunshineFlowers = 0;
$('#letterBtn').addEventListener('click', (event) => {
  sunshineFlowers++;
  const flower = document.createElement('span');
  flower.className = 'growing-flower';
  flower.textContent = '\u{1F33B}';
  event.currentTarget.insertAdjacentElement('beforebegin', flower);
  event.currentTarget.textContent = `Sunshine delivered (${sunshineFlowers})`;
  if (sunshineFlowers === 1) confetti();
});
let score = 0;
let gameStarted = false;
function buildGarden() {
  const board = $('#garden');
  board.replaceChildren();
  for (let i = 0; i < 10; i++) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'garden-tile';
    tile.textContent = '\u{1F33B}';
    tile.setAttribute('aria-label', 'Pick a sunflower');
    tile.addEventListener('click', () => {
      if (!gameStarted || tile.classList.contains('picked')) return;
      tile.classList.add('picked');
      score++;
      $('#score').textContent = score;
      if (score >= 10) {
        gameStarted = false;
        $('#gameStatus').textContent = 'You picked all 10 sunflowers! Make a birthday wish!';
        $('#playBtn').textContent = 'Play again';
        flowerShower();
      } else {
        $('#gameStatus').textContent = `${10 - score} more ${10 - score === 1 ? 'flower' : 'flowers'} to go!`;
      }
    });
    board.append(tile);
  }
}
$('#playBtn').addEventListener('click', () => {
  score = 0;
  gameStarted = true;
  $('#score').textContent = '0';
  $('#gameStatus').textContent = 'Garden time! Tap the sunflower tiles.';
  $('#playBtn').textContent = 'Picking flowers...';
  buildGarden();
});const allMemoryPhotos = [
  { src: 'images/WhatsApp Image 2026-12-11 at 19.45.41.jpeg', alt: 'Birthday photo 1' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.45.41 (1).jpeg', alt: 'Birthday photo 2' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.45.42.jpeg', alt: 'Birthday photo 3' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.45.42 (1).jpeg', alt: 'Birthday photo 4' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.46.18.jpeg', alt: 'Birthday photo 5' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.46.18 (1).jpeg', alt: 'Birthday photo 6' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.46.18 (2).jpeg', alt: 'Birthday photo 7' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.46.18 (3).jpeg', alt: 'Birthday photo 8' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.47.27.jpeg', alt: 'Birthday photo 9' },
  { src: 'images/WhatsApp Image 2026-12-11 at 19.53.35.jpeg', alt: 'Birthday photo 10' }
];
const balloonPhotoOrder = allMemoryPhotos.slice(0, 5);
const galleryPhotos = allMemoryPhotos.slice(5);
for (let index = balloonPhotoOrder.length - 1; index > 0; index--) {
  const randomIndex = Math.floor(Math.random() * (index + 1));
  [balloonPhotoOrder[index], balloonPhotoOrder[randomIndex]] = [balloonPhotoOrder[randomIndex], balloonPhotoOrder[index]];
}
function showPhotoViewer(src, alt, caption) {
  $('#largePhoto').src = src;
  $('#largePhoto').alt = alt;
  $('#photoCaption').textContent = caption;
  $('#photoViewer').showModal();
}
function animatePhotoReveal(photo, container, onFinish = () => {}, zoomInCenter = true) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onFinish();
    return;
  }
  const photoSize = photo.getBoundingClientRect();
  const width = zoomInCenter ? Math.min(window.innerWidth * 0.78, 560) : photoSize.width;
  const height = zoomInCenter ? Math.min(window.innerHeight * 0.72, 600) : photoSize.height;
  const start = {
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - height) / 2
  };
  const overlay = photo.cloneNode();
  overlay.classList.add('memory-photo-reveal-overlay');
  overlay.alt = '';
  overlay.setAttribute('aria-hidden', 'true');
  Object.assign(overlay.style, {
    position: 'fixed',
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${width}px`,
    height: `${height}px`,
    maxWidth: 'none',
    maxHeight: 'none',
    margin: '0',
    right: 'auto',
    bottom: 'auto',
    transform: 'none',
    zIndex: '1001',
    pointerEvents: 'none'
  });
  document.body.append(overlay);
  photo.style.visibility = 'hidden';
  container.style.pointerEvents = 'none';
  const centerReveal = overlay.animate(
    zoomInCenter
      ? [{ opacity: 0, transform: 'scale(.78)' }, { opacity: 1, transform: 'scale(1)' }]
      : [{ opacity: 0 }, { opacity: 1 }],
    { duration: 260, easing: 'ease-out' }
  );
  centerReveal.onfinish = () => window.setTimeout(() => {
    const target = photo.getBoundingClientRect();
    const returnToBalloon = overlay.animate([
      {
        left: `${start.left}px`,
        top: `${start.top}px`,
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: '18px'
      },
      {
        left: `${target.left}px`,
        top: `${target.top}px`,
        width: `${target.width}px`,
        height: `${target.height}px`,
        borderRadius: '14px'
      }
    ], { duration: 650, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'forwards' });
    returnToBalloon.onfinish = () => {
      photo.style.visibility = '';
      container.style.pointerEvents = '';
      overlay.remove();
      onFinish();
    };
  }, 450);
}
document.querySelectorAll('.memory-balloon').forEach((balloon, index) => {
  const photo = balloon.querySelector('.balloon-memory-photo');
  balloon.addEventListener('click', () => {
    if (balloon.classList.contains('is-popping')) return;
    if (balloon.classList.contains('is-popped')) {
      showPhotoViewer(photo.src, photo.alt, 'A little memory, popped just for you.');
      return;
    }
    const memory = balloonPhotoOrder[index];
    photo.src = memory.src;
    photo.alt = memory.alt;
    balloon.classList.add('is-popping');
  });
  balloon.addEventListener('animationend', (event) => {
    if (event.target !== balloon || event.animationName !== 'balloonPop') return;
    balloon.classList.remove('is-popping');
    balloon.classList.add('is-popped');
    balloon.setAttribute('aria-label', 'View revealed birthday memory');
    photo.classList.remove('hidden');
    animatePhotoReveal(photo, balloon);
  });
});
$('#closePhoto').addEventListener('click', () => $('#photoViewer').close());
$('#photoViewer').addEventListener('click', (event) => {
  if (event.target === $('#photoViewer')) $('#photoViewer').close();
});
const gallery = document.querySelector('.gallery');
const galleryImages = galleryPhotos.map(({ src, alt }) => {
  const image = document.createElement('img');
  image.src = src;
  image.alt = alt;
  return image;
});
const galleryFaceOrder = Array.from({ length: galleryImages.length }, (_, imageIndex) => imageIndex);
const galleryFaces = galleryFaceOrder.map((imageIndex, faceIndex) => {
  const face = document.createElement('div');
  face.className = 'gallery-face';
  face.style.setProperty('--face-angle', `${faceIndex * 360 / galleryImages.length}deg`);
  const photo = galleryImages[imageIndex].cloneNode();
  photo.className = 'gallery-photo';
  photo.alt = '';
  photo.setAttribute('aria-hidden', 'true');
  const placeholder = document.createElement('span');
  placeholder.className = 'gallery-face-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  const placeholderMark = document.createElement('span');
  placeholderMark.className = 'gallery-placeholder-mark';
  placeholderMark.textContent = '\u{1F33B}';
  const placeholderLabel = document.createElement('span');
  placeholderLabel.className = 'gallery-placeholder-label';
  placeholderLabel.textContent = 'A memory awaits';
  placeholder.append(placeholderMark, placeholderLabel);
  face.append(photo, placeholder);
  return face;
});
gallery.replaceChildren(...galleryFaces);
const galleryStage = document.createElement('div');
galleryStage.className = 'gallery-stage';
galleryStage.setAttribute('role', 'button');
galleryStage.setAttribute('tabindex', '0');
galleryStage.setAttribute('aria-label', `Photo cylinder. Click to reveal picture 1 of ${galleryImages.length}.`);
gallery.before(galleryStage);
galleryStage.append(gallery);
gallery.classList.add('gallery-cylinder');
const galleryStatus = document.createElement('p');
galleryStatus.className = 'gallery-status';
galleryStatus.setAttribute('aria-live', 'polite');
galleryStatus.textContent = `Click the cylinder to reveal picture 1 of ${galleryImages.length}.`;
galleryStage.after(galleryStatus);
const galleryInstruction = gallery.closest('.gallery-section').querySelector('p:not(.eyebrow)');
galleryInstruction.textContent = 'Click the cylinder to reveal each photo in its place.';
const letterSection = document.querySelector('.letter');
gallery.closest('.gallery-section').insertAdjacentElement('afterend', letterSection);
letterSection.querySelector('h2').textContent = 'Letters for You';
const letterSalutation = document.createElement('p');
letterSalutation.className = 'letter-greeting';
letterSalutation.textContent = 'Dear Jana,';
letterSection.querySelector('h2').after(letterSalutation);
const storySection = document.createElement('section');
storySection.className = 'section story-section';
storySection.setAttribute('aria-labelledby', 'storyHeading');
const storyEyebrow = document.createElement('p');
storyEyebrow.className = 'eyebrow';
storyEyebrow.textContent = 'CHAPTERS OF US';
const storyHeading = document.createElement('h2');
storyHeading.id = 'storyHeading';
storyHeading.textContent = 'Our Story';
const storyIntro = document.createElement('p');
storyIntro.className = 'story-intro';
storyIntro.textContent = 'Every beautiful story is made of little moments, shared smiles, and memories worth keeping.';
const storyChapters = document.createElement('div');
storyChapters.className = 'story-chapters';
[
  ['The little beginnings', 'Sometimes the smallest moments become the start of something wonderful.'],
  ['Moments to treasure', 'Laughter, kindness, and the memories we make bring every chapter to life.'],
  ['Still unfolding', 'There are more smiles, surprises, and beautiful memories waiting ahead.']
].forEach(([title, text], index) => {
  const chapter = document.createElement('article');
  chapter.className = 'story-chapter';
  const number = document.createElement('span');
  number.className = 'story-number';
  number.textContent = String(index + 1).padStart(2, '0');
  const heading = document.createElement('h3');
  heading.textContent = title;
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  chapter.append(number, heading, paragraph);
  storyChapters.append(chapter);
});
storySection.append(storyEyebrow, storyHeading, storyIntro, storyChapters);
document.querySelector('#songs').insertAdjacentElement('afterend', storySection);
const giftSection = document.createElement('section');
giftSection.className = 'section mystery-gifts';
giftSection.setAttribute('aria-labelledby', 'mysteryGiftsHeading');
const giftsEyebrow = document.createElement('p');
giftsEyebrow.className = 'eyebrow';
giftsEyebrow.textContent = 'A LITTLE SOMETHING JUST FOR YOU';
const giftsHeading = document.createElement('h2');
giftsHeading.id = 'mysteryGiftsHeading';
giftsHeading.textContent = 'Mystery Gifts';
const giftsIntro = document.createElement('p');
giftsIntro.className = 'gifts-intro';
giftsIntro.textContent = 'Pick a gift to unwrap a little birthday surprise.';
const giftGrid = document.createElement('div');
giftGrid.className = 'mystery-gift-grid';
[
  'A birthday wish for a year full of little joys and big dreams.',
  'A reminder that you are loved more than words can say.',
  'More laughter, adventures, and lovely memories are waiting ahead.'
].forEach((message, index) => {
  const giftCard = document.createElement('article');
  giftCard.className = 'mystery-gift-card';
  const giftButton = document.createElement('button');
  giftButton.type = 'button';
  giftButton.className = 'mystery-gift-button';
  giftButton.setAttribute('aria-expanded', 'false');
  giftButton.setAttribute('aria-controls', `mysteryGiftMessage${index + 1}`);
  giftButton.setAttribute('aria-label', `Open mystery gift ${index + 1}`);
  const giftIcon = document.createElement('span');
  giftIcon.className = 'mystery-gift-icon';
  giftIcon.setAttribute('aria-hidden', 'true');
  giftIcon.textContent = '🎁';
  const giftLabel = document.createElement('span');
  giftLabel.className = 'mystery-gift-label';
  giftLabel.textContent = `Gift ${index + 1}`;
  const giftMessage = document.createElement('p');
  giftMessage.className = 'mystery-gift-message';
  giftMessage.id = `mysteryGiftMessage${index + 1}`;
  giftMessage.setAttribute('role', 'status');
  giftMessage.textContent = message;
  giftMessage.hidden = true;
  giftButton.addEventListener('click', () => {
    if (giftButton.classList.contains('is-open')) return;
    giftButton.classList.add('is-open');
    giftButton.setAttribute('aria-expanded', 'true');
    giftButton.setAttribute('aria-label', `Mystery gift ${index + 1} opened`);
    giftIcon.textContent = '💝';
    giftLabel.textContent = 'Surprise revealed';
    giftMessage.hidden = false;
  });
  giftButton.append(giftIcon, giftLabel);
  giftCard.append(giftButton, giftMessage);
  giftGrid.append(giftCard);
});
giftSection.append(giftsEyebrow, giftsHeading, giftsIntro, giftGrid);
document.querySelector('.game').insertAdjacentElement('afterend', giftSection);
let galleryIndex = -1;
let galleryRotation = 0;
function updateGalleryRadius() {
  const maxFaceWidth = window.innerWidth <= 700 ? 220 : 250;
  const faceWidth = Math.min(maxFaceWidth, window.innerWidth * 0.55);
  const radius = faceWidth / (2 * Math.sin(Math.PI / galleryImages.length));
  gallery.style.setProperty('--gallery-radius', `${radius}px`);
}
updateGalleryRadius();
window.addEventListener('resize', updateGalleryRadius);
function revealNextGalleryPhoto(direction = 1) {
  const firstSelection = galleryIndex === -1;
  galleryIndex = (galleryIndex + direction + galleryImages.length) % galleryImages.length;
  const rotationStep = 360 / galleryImages.length;
  galleryRotation = firstSelection
    ? (direction < 0 ? rotationStep : 0)
    : galleryRotation - direction * rotationStep;
  gallery.style.setProperty('--gallery-rotation', `${galleryRotation}deg`);
  const face = galleryFaces[galleryIndex];
  face.classList.add('is-revealed');
  const image = galleryImages[galleryIndex];
  galleryStage.setAttribute('aria-label', `Photo cylinder, picture ${galleryIndex + 1} of ${galleryImages.length}: ${image.alt}.`);
  galleryStatus.textContent = `Picture ${galleryIndex + 1} of ${galleryImages.length}: ${image.alt}`;
}
galleryStage.setAttribute('aria-label', `Photo cylinder. Click to reveal picture 1 of ${galleryImages.length}.`);
galleryStage.addEventListener('click', () => revealNextGalleryPhoto());
galleryStage.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    revealNextGalleryPhoto();
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    revealNextGalleryPhoto();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    revealNextGalleryPhoto(-1);
  }
});
const typedLetter = $('#typedLetter');
const envelopeGrid = document.createElement('div');
envelopeGrid.className = 'love-envelope-grid';
envelopeGrid.setAttribute('role', 'group');
envelopeGrid.setAttribute('aria-label', 'Three love letters');
const loveLetters = [
  'I love how you bring warmth to even the simplest moments. Being with you makes ordinary days feel brighter.',
  'Your kindness, your laughter, and all the little things that make you you mean more to me than words can say.',
  'I hope your birthday reminds you how deeply loved you are, today and every day that follows.'
];
const letterDialog = document.createElement('dialog');
letterDialog.className = 'love-letter-dialog';
letterDialog.id = 'loveLetterDialog';
letterDialog.setAttribute('aria-labelledby', 'loveLetterDialogTitle');
const closeLetterButton = document.createElement('button');
closeLetterButton.type = 'button';
closeLetterButton.className = 'close-love-letter';
closeLetterButton.setAttribute('aria-label', 'Close love letter');
closeLetterButton.textContent = '×';
const letterDialogTitle = document.createElement('h3');
letterDialogTitle.id = 'loveLetterDialogTitle';
const letterDialogText = document.createElement('p');
letterDialogText.className = 'love-letter-dialog-text';
letterDialog.append(closeLetterButton, letterDialogTitle, letterDialogText);
document.body.append(letterDialog);
let activeEnvelope = null;
let letterTypingTimer = null;
closeLetterButton.addEventListener('click', () => letterDialog.close());
letterDialog.addEventListener('click', (event) => {
  if (event.target === letterDialog) letterDialog.close();
});
letterDialog.addEventListener('close', () => {
  if (letterTypingTimer !== null) window.clearTimeout(letterTypingTimer);
  letterTypingTimer = null;
  letterDialogText.classList.remove('is-typing');
  if (!activeEnvelope) return;
  activeEnvelope.setAttribute('aria-expanded', 'false');
  activeEnvelope.focus();
  activeEnvelope = null;
});
function openLoveLetter(envelope, index, letterText) {
  if (letterTypingTimer !== null) window.clearTimeout(letterTypingTimer);
  letterTypingTimer = null;
  activeEnvelope = envelope;
  envelope.setAttribute('aria-expanded', 'true');
  letterDialogTitle.textContent = `Love letter ${index + 1}`;
  letterDialogText.textContent = '';
  letterDialog.showModal();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    letterDialogText.textContent = letterText;
    return;
  }
  letterDialogText.classList.add('is-typing');
  let characterIndex = 0;
  const typeNext = () => {
    if (characterIndex < letterText.length) {
      letterDialogText.textContent += letterText[characterIndex++];
      letterTypingTimer = window.setTimeout(typeNext, 28);
    } else {
      letterTypingTimer = null;
      letterDialogText.classList.remove('is-typing');
    }
  };
  typeNext();
}
loveLetters.forEach((letterText, index) => {
  const envelope = document.createElement('button');
  envelope.type = 'button';
  envelope.className = 'love-envelope';
  envelope.setAttribute('aria-label', `Open love letter ${index + 1}`);
  envelope.setAttribute('aria-expanded', 'false');
  envelope.setAttribute('aria-controls', letterDialog.id);
  const paper = document.createElement('span');
  paper.className = 'envelope-paper';
  paper.setAttribute('aria-hidden', 'true');
  const heart = document.createElement('span');
  heart.className = 'envelope-heart';
  heart.textContent = '♥';
  paper.append(heart);
  const prompt = document.createElement('span');
  prompt.className = 'envelope-prompt';
  prompt.textContent = 'Open me';
  envelope.append(paper, prompt);
  envelope.addEventListener('click', () => {
    if (envelope.classList.contains('is-popping') || letterDialog.open) return;
    envelope.classList.add('is-popping');
    envelope.addEventListener('animationend', (event) => {
      if (event.animationName !== 'loveEnvelopePop') return;
      envelope.classList.remove('is-popping');
      envelope.classList.add('is-open');
      openLoveLetter(envelope, index, letterText);
    }, { once: true });
  });
  envelopeGrid.append(envelope);
});
typedLetter.replaceWith(envelopeGrid);
function confetti() {
  document.querySelectorAll('.birthday-confetti').forEach((piece) => {
    piece.getAnimations().forEach((animation) => animation.cancel());
    piece.remove();
  });
  for (let i = 0; i < 16; i++) {
    const piece = document.createElement('span');
    piece.className = 'birthday-confetti';
    piece.textContent = ['\u{1F33B}', '\u{1F33C}', '\u{2728}', '\u{1F49B}'][i % 4];
    piece.style.cssText = `position:fixed;left:${Math.random() * 100}vw;top:-30px;font-size:24px;z-index:99;pointer-events:none`;
    document.body.append(piece);
    piece.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 50}px) rotate(650deg)` }], { duration: 1800 + Math.random() * 800 }).onfinish = () => piece.remove();
  }
}


function flowerShower() {
  const layer = document.createElement('div');
  layer.className = 'flower-shower';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  for (let i = 0; i < 48; i++) {
    const flower = document.createElement('span');
    flower.textContent = '\u{1F33B}';
    flower.style.left = `${Math.random() * 100}%`;
    flower.style.animationDuration = `${3 + Math.random() * 4}s`;
    flower.style.animationDelay = `${Math.random() * 2}s`;
    flower.style.fontSize = `${12 + Math.random() * 10}px`;
    layer.append(flower);
  }
  setTimeout(() => layer.remove(), 8500);
}
function startScrollEffects() {
  document.querySelectorAll('#birthday .section, #birthday .hero, #birthday footer').forEach((section) => {
    section.classList.add('scroll-reveal');
    section.querySelectorAll('div:not(.gallery), .memory').forEach((item, index) => {
      item.classList.add('scroll-child');
      item.style.setProperty('--reveal-delay', `${index * 110}ms`);
    });
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.scroll-reveal, .scroll-child').forEach((item) => observer.observe(item));
}
