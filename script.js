// ==========================================
// 1. ESTADO DEL CARRITO Y LOCALSTORAGE
// ==========================================
let carrito = JSON.parse(localStorage.getItem('moefigures_carrito')) || [];

const cartCountEl = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const btnVaciar = document.getElementById('vaciar-carrito');
const apiProductosEl = document.getElementById('api-productos');

function guardarCarrito() {
    localStorage.setItem('moefigures_carrito', JSON.stringify(carrito));
}

function agregarAlCarrito(producto) {
    const existente = carrito.find((item) => item.id === producto.id);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
    }
    guardarCarrito();
    renderizarCarrito();
}

function cambiarCantidad(id, delta) {
    const item = carrito.find((p) => p.id === id);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        carrito = carrito.filter((p) => p.id !== id);
    }
    guardarCarrito();
    renderizarCarrito();
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter((p) => p.id !== id);
    guardarCarrito();
    renderizarCarrito();
}

function renderizarCarrito() {
    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    cartCountEl.textContent = totalUnidades;

    if (carrito.length === 0) {
        cartItemsEl.innerHTML = '<p class="texto">Tu carrito está vacío.</p>';
        cartTotalEl.textContent = '0.00';
        return;
    }

    cartItemsEl.innerHTML = '';
    let totalPrecio = 0;

    carrito.forEach((item) => {
        const subtotal = item.price * item.cantidad;
        totalPrecio += subtotal;

        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div>
                    <p class="texto"><strong>${item.title}</strong></p>
                    <p class="texto">$${item.price.toFixed(2)} c/u — Subtotal: $${subtotal.toFixed(2)}</p>
                </div>
            </div>
            <div class="cart-controls">
                <button type="button" class="btn-qty" data-action="restar" data-id="${item.id}" aria-label="Restar una unidad">-</button>
                <span class="texto">${item.cantidad}</span>
                <button type="button" class="btn-qty" data-action="sumar" data-id="${item.id}" aria-label="Sumar una unidad">+</button>
                <button type="button" class="btn-qty" data-action="eliminar" data-id="${item.id}" aria-label="Eliminar producto">Eliminar</button>
            </div>
        `;
        cartItemsEl.appendChild(div);
    });

    cartTotalEl.textContent = totalPrecio.toFixed(2);
}

cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const { action, id } = btn.dataset;
    if (action === 'sumar') cambiarCantidad(id, 1);
    if (action === 'restar') cambiarCantidad(id, -1);
    if (action === 'eliminar') eliminarDelCarrito(id);
});

btnVaciar.addEventListener('click', () => {
    carrito = [];
    guardarCarrito();
    renderizarCarrito();
});

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-agregar[data-id]');
    if (!btn) return;

    const producto = {
        id: btn.dataset.id,
        title: btn.dataset.title,
        price: parseFloat(btn.dataset.price),
        image: btn.dataset.image
    };
    agregarAlCarrito(producto);
});

// ==========================================
// 2. FETCH API (FIGURAS COLECCIONABLES - POKÉAPI)
// ==========================================
async function cargarProductosAPI() {
    const idsFiguras = [25, 133, 39, 1, 4, 7]; // Pikachu, Eevee, Jigglypuff, Bulbasaur, Charmander, Squirtle

    try {
        const peticiones = idsFiguras.map((id) =>
            fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then((res) => {
                if (!res.ok) throw new Error('Error al consultar PokéAPI');
                return res.json();
            })
        );

        const resultados = await Promise.all(peticiones);
        apiProductosEl.innerHTML = '';

        resultados.forEach((poke, index) => {
            const nombreCapitalizado = poke.name.charAt(0).toUpperCase() + poke.name.slice(1);
            const tituloFigura = `Figura ${nombreCapitalizado}`;
            const precioFigura = 60 + (index * 10);
            const imagenFigura = poke.sprites.other['official-artwork'].front_default;

            const card = document.createElement('article');
            card.className = 'box';
            card.innerHTML = `
                <img src="${imagenFigura}" alt="${tituloFigura}" class="foto" style="object-fit: contain; padding: 15px;">
                <div class="box-header">
                    <h3 class="box-title">${tituloFigura}</h3>
                    <div class="precio">
                        <p class="precio-texto">$${precioFigura}</p>
                    </div>
                </div>
                <p class="texto">Figura coleccionable edición japonesa de ${nombreCapitalizado} (#${poke.id}). Incluye base de exhibición.</p>
                <button type="button" class="btn-agregar"
                    data-id="api-${poke.id}"
                    data-title="${tituloFigura}"
                    data-price="${precioFigura}"
                    data-image="${imagenFigura}">
                    Agregar al carrito
                </button>
            `;
            apiProductosEl.appendChild(card);
        });
    } catch (error) {
        apiProductosEl.innerHTML = '<p class="texto">No se pudieron cargar las figuras del catálogo en este momento.</p>';
        console.error(error);
    }
}

// ==========================================
// 3. VALIDACIÓN Y ENVÍO DE FORMULARIO (FORMSPREE)
// ==========================================
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nombre || !email || !mensaje) {
        formStatus.textContent = 'Por favor, completá todos los campos obligatorios.';
        formStatus.style.color = '#c0392b';
        return;
    }

    if (!emailRegex.test(email)) {
        formStatus.textContent = 'Ingresá un correo electrónico válido.';
        formStatus.style.color = '#c0392b';
        return;
    }

    formStatus.textContent = 'Enviando mensaje...';
    formStatus.style.color = '#555';

    try {
        const response = await fetch(contactForm.action, {
            method: 'POST',
            body: new FormData(contactForm),
            headers: { Accept: 'application/json' }
        });

        if (response.ok) {
            formStatus.textContent = '¡Gracias por tu mensaje! Te responderemos pronto.';
            formStatus.style.color = '#27ae60';
            contactForm.reset();
        } else {
            formStatus.textContent = 'Hubo un problema al enviar el formulario. Intentá nuevamente.';
            formStatus.style.color = '#c0392b';
        }
    } catch (error) {
        formStatus.textContent = 'Error de conexión. Revisá tu internet e intentá de nuevo.';
        formStatus.style.color = '#c0392b';
    }
});

// Inicializar al cargar la página
renderizarCarrito();
cargarProductosAPI();