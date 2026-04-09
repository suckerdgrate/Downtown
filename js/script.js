function toggleMenu() {
  const nav = document.getElementById("nav");
  nav.style.display = nav.style.display === "flex" ? "none" : "flex";
}

function bookNow(e) {
  e.preventDefault();

  let email = document.getElementById("email").value;

  if (!email) {
    alert("Please enter your email before booking");
    return;
  }

  let handler = PaystackPop.setup({
    key: 'pk_test_34539aa02f7fc887cb631dd3b6a701ea9d86079e',
    email: email,
    amount: 500000, // ₦5000 (you can change this)
    currency: "NGN",

    callback: function(response) {
      alert("Payment successful! Ref: " + response.reference);
    },

    onClose: function() {
      alert("Payment cancelled");
    }
  });

  handler.openIframe();
}

// PAYSTACK PAYMENT FOR ROOM IMAGES
document.querySelectorAll('.pay-room').forEach(img => {
  img.addEventListener('click', function() {
    const roomName = img.dataset.room;
    const roomPrice = img.dataset.price;

    const email = prompt("Enter your email for payment"); 
    if (!email) return alert("Email is required to proceed");

    const handler = PaystackPop.setup({
      key: 'pk_test_34539aa02f7fc887cb631dd3b6a701ea9d86079e', // your public key
      email: email,
      amount: roomPrice * 100, // Paystack uses kobo
      currency: "NGN",
      metadata: {
        custom_fields: [
          { display_name: "Room Selected", variable_name: "room_name", value: roomName },
          { display_name: "Email", variable_name: "email", value: email }
        ]
      },
      callback: function(response) {
        alert("Payment successful! Ref: " + response.reference + " for " + roomName);
        window.location.href = "success.html"; // optional
      },
      onClose: function() {
        alert("Payment cancelled");
      }
    });

    handler.openIframe();
  });
});

document.querySelectorAll('.room-slider').forEach(slider => {
  const slides = slider.querySelector('.room-slides');
  const images = slides.querySelectorAll('img');
  const prev = slider.querySelector('.prev');
  const next = slider.querySelector('.next');

  let index = 0;

  function showSlide() {
    slides.style.transform = `translateX(-${index * 100}%)`;
  }

  next.addEventListener('click', () => {
    index = (index + 1) % images.length;
    showSlide();
  });

  prev.addEventListener('click', () => {
    index = (index - 1 + images.length) % images.length;
    showSlide();
  });
});


const track = document.querySelector('.carousel-track');
const nextBtn = document.querySelector('.service-next');
const prevBtn = document.querySelector('.service-prev');

let serviceIndex = 0;

function updateSlider() {
  const cardWidth = document.querySelector('.service-card').offsetWidth + 20;
  track.style.transform = `translateX(-${serviceIndex * cardWidth}px)`;
}

nextBtn.addEventListener('click', () => {
  if (serviceIndex < track.children.length - 3) {
    serviceIndex++;
    updateSlider();
  }
});

prevBtn.addEventListener('click', () => {
  if (serviceIndex > 0) {
    serviceIndex--;
    updateSlider();
  }
});

/* Auto slide */
setInterval(() => {
  if (serviceIndex < track.children.length - 3) {
    serviceIndex++;
  } else {
    serviceIndex = 0;
  }
  updateSlider();
}, 4000);

// Modal functionality
const modal = document.getElementById('paymentModal');
const modalClose = modal.querySelector('.close');
const modalRoomName = document.getElementById('modalRoomName');
const modalEmail = document.getElementById('modalEmail');
const modalCheckin = document.getElementById('modalCheckin');
const modalCheckout = document.getElementById('modalCheckout');
const modalNights = document.getElementById('modalNights');
const modalTotalPrice = document.getElementById('modalTotalPrice');
const paymentForm = document.getElementById('paymentForm');

let currentRoomPrice = 0;

// Close modal
modalClose.onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if(e.target === modal) modal.style.display = 'none'; }

// Click on room image
document.querySelectorAll('.pay-room').forEach(img => {
  img.addEventListener('click', function() {
    const roomName = img.dataset.room;
    const roomPrice = parseInt(img.dataset.price);

    currentRoomPrice = roomPrice;
    modalRoomName.textContent = roomName;
    modalTotalPrice.value = roomPrice;

    modal.style.display = 'block';
  });
});

// Calculate nights and total price when dates change
modalCheckin.addEventListener('change', calculateTotal);
modalCheckout.addEventListener('change', calculateTotal);

function calculateTotal() {
  const checkin = new Date(modalCheckin.value);
  const checkout = new Date(modalCheckout.value);
  if(checkin && checkout && checkout > checkin){
    const diffTime = checkout - checkin;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    modalNights.value = diffDays;
    modalTotalPrice.value = currentRoomPrice * diffDays;
  }
}

// Submit payment
paymentForm.addEventListener('submit', function(e){
  e.preventDefault();
  const email = modalEmail.value;
  const amount = parseInt(modalTotalPrice.value) * 100; // kobo for Paystack

  const handler = PaystackPop.setup({
    key: 'pk_test_34539aa02f7fc887cb631dd3b6a701ea9d86079e',
    email: email,
    amount: amount,
    currency: "NGN",
    metadata: {
      custom_fields: [
        { display_name: "Room Selected", variable_name: "room_name", value: modalRoomName.textContent },
        { display_name: "Email", variable_name: "email", value: email }
      ]
    },
    callback: function(response){
      alert("Payment successful! Ref: " + response.reference + " for " + modalRoomName.textContent);
      modal.style.display = 'none';
      window.location.href = "success.html";
    },
    onClose: function(){
      alert("Payment cancelled");
    }
  });

  handler.openIframe();
});
