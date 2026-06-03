/**
 * InAmigos Foundation - Website Script
 * Contains interactive behaviors, animations, and accessibility logic.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // 1. DOM ELEMENTS
  // ==========================================================================
  const header = document.getElementById('header');
  const scrollProgress = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTopBtn = document.getElementById('back-to-top');
  const revealElements = document.querySelectorAll('.reveal');
  const statNumbers = document.querySelectorAll('.hero-stat-number, .impact-number');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  // ==========================================================================
  // 2. SCROLL PROGRESS & HEADER GLASSMORPHISM
  // ==========================================================================
  const handleScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    // Update scroll progress bar
    if (docHeight > 0) {
      const scrollPercent = (scrollTop / docHeight) * 100;
      scrollProgress.style.width = `${scrollPercent}%`;
    }
    
    // Sticky Header Glassmorphism Effect
    if (scrollTop > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Back-to-Top Button Visibility
    if (scrollTop > 500) {
      backToTopBtn.classList.add('active');
    } else {
      backToTopBtn.classList.remove('active');
    }
  };

  window.addEventListener('scroll', handleScroll);
  // Initial run in case page is refreshed while scrolled
  handleScroll();

  // ==========================================================================
  // 3. RESPONSIVE MOBILE MENU
  // ==========================================================================
  const toggleMenu = () => {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', !isExpanded);
    navToggle.classList.toggle('open');
    navMenu.classList.toggle('active');
  };

  const closeMenu = () => {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.classList.remove('open');
    navMenu.classList.remove('active');
  };

  navToggle.addEventListener('click', toggleMenu);

  // Close menu when clicking nav links
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when clicking outside of navbar/menu
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active') && 
        !navMenu.contains(e.target) && 
        !navToggle.contains(e.target)) {
      closeMenu();
    }
  });

  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeLightbox();
    }
  });

  // ==========================================================================
  // 4. STAT COUNTER ANIMATIONS
  // ==========================================================================
  const animateCounter = (element) => {
    const target = parseInt(element.getAttribute('data-target'), 10);
    const duration = 2000; // 2 seconds duration
    const stepTime = Math.max(Math.floor(duration / target), 10);
    let current = 0;
    
    // Determine the step size based on target to smooth out larger numbers
    const increment = target > 1000 ? Math.ceil(target / 100) : 1;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target.toLocaleString('en-IN') + '+';
        clearInterval(timer);
      } else {
        element.textContent = current.toLocaleString('en-IN') + '+';
      }
    }, stepTime);
  };

  // ==========================================================================
  // 5. INTERSECTION OBSERVER FOR TRANSITIONS & COUNTERS
  // ==========================================================================
  
  // Options for observers
  const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  // Section Reveal Observer
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Stop observing after reveal
      }
    });
  }, observerOptions);

  revealElements.forEach(elem => {
    revealObserver.observe(elem);
  });

  // Counter Statistics Observer
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target); // Animate only once
      }
    });
  }, { threshold: 0.5 }); // Trigger when 50% visible

  statNumbers.forEach(num => {
    counterObserver.observe(num);
  });

  // ==========================================================================
  // 6. ACTIVE LINK NAVIGATION HIGHLIGHT
  // ==========================================================================
  const sections = document.querySelectorAll('section');
  
  const highlightNavigation = () => {
    let scrollPos = window.scrollY || document.documentElement.scrollTop;
    
    sections.forEach(section => {
      // Offset values to highlight active section slightly before it reaches absolute top
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightNavigation);
  highlightNavigation(); // Run initially

  // ==========================================================================
  // 7. LIGHTBOX FOR IMAGES
  // ==========================================================================
  const openLightbox = (imagePath, altText) => {
    lightboxImg.src = imagePath;
    lightboxImg.alt = altText;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Disable page scrolling
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Re-enable page scrolling
    lightboxImg.src = '';
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      openLightbox(img.src, img.alt);
    });
    
    // Accessibility: open lightbox on Enter key
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const img = item.querySelector('img');
        openLightbox(img.src, img.alt);
      }
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  
  // Close lightbox on clicking dark background overlay
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // ==========================================================================
  // 8. ACCESSIBILITY ENHANCEMENT - SMOOTH ACCESSIBLE SCROLLING
  // ==========================================================================
  // Focus redirection for screen readers on local scroll link targets
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        // Custom scrolling behavior options
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        
        // Focus the target element to maintain tab order
        setTimeout(() => {
          targetElement.setAttribute('tabindex', '-1');
          targetElement.focus({ preventScroll: true });
        }, 800);
      }
    });
  });

});
