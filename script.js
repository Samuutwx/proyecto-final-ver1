// Espera a que el DOM este listo antes de conectar interacciones.
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const links = document.querySelectorAll(".nav-links a, .hero-actions a, .footer-brand");
  const sections = document.querySelectorAll("main section[id]");
  const revealItems = document.querySelectorAll(".reveal");
  const filterButtons = document.querySelectorAll(".day-filter");
  const scheduleItems = document.querySelectorAll(".schedule-item");
  const chipButtons = document.querySelectorAll(".chip-button");
  const artistCards = document.querySelectorAll(".artist-card[data-artista]");
  const artistLinks = document.querySelectorAll("a[data-artista]");
  const galleryButtons = document.querySelectorAll(".gallery-item");
  const lightbox = document.querySelector("#lightbox");
  const lightboxImage = lightbox.querySelector("img");
  const lightboxClose = document.querySelector(".lightbox-close");
  const contactForm = document.querySelector("#contactForm");
  const formStatus = document.querySelector(".form-status");

  // Menu: expande/contrae la navbar y actualiza atributos de accesibilidad
  navToggle.addEventListener("click", () => {
    const isExpanded = document.querySelector(".navbar").classList.toggle("expanded");
    navToggle.classList.toggle("open", isExpanded);
    navLinks.classList.toggle("open", isExpanded);
    navToggle.setAttribute("aria-expanded", String(isExpanded));
  });

  // Desplazamiento suave con cierre automatico del menu en pantallas pequenas.
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || !targetId.startsWith("#")) return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      navLinks.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Animaciones suaves al entrar en pantalla.
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));

  // Marca el enlace activo del menu segun la seccion visible.
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        document.querySelectorAll(".nav-links a").forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach((section) => navObserver.observe(section));

  // Enlaces a detalle de artista: se generan desde js/artistas.js.
  artistLinks.forEach((link) => {
    const artistId = link.dataset.artista;
    if (artistId) {
      link.href = urlArtista(artistId);
    }
  });

  // Filtro de horarios por dia.
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedDay = button.dataset.day;

      filterButtons.forEach((item) => item.classList.toggle("active", item === button));

      scheduleItems.forEach((item) => {
        const shouldShow = selectedDay === "todos" || item.dataset.day === selectedDay;
        item.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  // Botones de artista: simulan guardar una ruta personal.
  chipButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const saved = button.classList.toggle("saved");
      button.textContent = saved ? "Agregado" : "Agregar a mi ruta";
    });
  });

  // Tarjeta completa clicable: redirige al detalle del artista.
  artistCards.forEach((card) => {
    card.style.cursor = "pointer";

    card.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) return;

      const artistId = card.dataset.artista;
      if (artistId) {
        window.location.href = urlArtista(artistId);
      }
    });
  });

  // Galeria interactiva con lightbox.
  galleryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      lightboxClose.focus();
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
  };

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });

  // Sistema de almacenamiento de datos para formulario de contacto
  const DB_KEY = 'fep_contactos_db';
  
  // Función para obtener todos los contactos almacenados
  function obtenerContactos() {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
  }
  
  // Función para guardar un nuevo contacto
  function guardarContacto(contacto) {
    const contactos = obtenerContactos();
    const nuevoContacto = {
      id: Date.now().toString(), // ID único basado en timestamp
      ...contacto,
      fecha: new Date().toISOString(),
      fechaFormateada: new Date().toLocaleString('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    contactos.push(nuevoContacto);
    localStorage.setItem(DB_KEY, JSON.stringify(contactos));
    return nuevoContacto;
  }
  
  // Función para ver contactos en consola (para debugging)
  function verContactosEnConsola() {
    const contactos = obtenerContactos();
    console.log('📊 Base de datos de contactos FEP:', contactos);
    console.log(`📈 Total de mensajes: ${contactos.length}`);
    return contactos;
  }
  
  // Exponer función para debugging en consola
  window.verContactosFEP = verContactosEnConsola;
  window.exportarContactosFEP = () => {
    const contactos = obtenerContactos();
    const dataStr = JSON.stringify(contactos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fep_contactos_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    console.log('✅ Contactos exportados a JSON');
  };
  
  // Formulario de contacto: valida, guarda en BD y muestra confirmacion
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      formStatus.textContent = "Revisa los campos requeridos.";
      return;
    }

    // Capturar datos del formulario
    const formData = new FormData(contactForm);
    const contacto = {
      nombre: formData.get('name'),
      email: formData.get('email'),
      mensaje: formData.get('message')
    };

    // Guardar en localStorage
    try {
      const contactoGuardado = guardarContacto(contacto);
      console.log('✅ Nuevo contacto guardado:', contactoGuardado);
      
      formStatus.textContent = "Mensaje enviado. Te contactaremos pronto.";
      contactForm.reset();
    } catch (error) {
      console.error('❌ Error al guardar contacto:', error);
      formStatus.textContent = "Error al enviar mensaje. Intenta nuevamente.";
    }
  });
});
