function iniciarApp() {
    const resultado = document.querySelector('#resultado');
    const selectCategorias = document.querySelector('#categorias');
    
    if(selectCategorias) {
        selectCategorias.addEventListener('change', seleccionarCategoria)
        obtenerCategorias();
    }

    const favoritosDiv = document.querySelector('.favoritos');
    if(favoritosDiv) { obtenerFavoritos(); }

    const modal = new bootstrap.Modal('#modal', {});

    function obtenerCategorias() {
        const url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => msotrarCategorias(resultado.categories))
    }

    function msotrarCategorias(categorias = []) {
        categorias.forEach(categoria => {
            const option = document.createElement('OPTION');
            option.value = categoria.strCategory;
            option.textContent = categoria.strCategory;
            selectCategorias.appendChild(option);     
        })
    }

    function seleccionarCategoria(e) {
        const categoria = e.target.value;
        const url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoria}`;
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => mostrarRecetas(resultado.meals))
    }

    function mostrarRecetas(recetas = []) {
        limpiarHtml(resultado);

        const heading = document.createElement('H2');
        heading.classList.add('text-center', 'fw-bold', 'mb-5');
        heading.textContent = recetas.length ? 'Resultados Encontrados': 'No hay resultados';
        resultado.appendChild(heading);
        
        recetas.forEach(receta => {
            const { idMeal, strMeal, strMealThumb } = receta;

            const recetaContenedor = document.createElement('DIV');
            recetaContenedor.classList.add('col-md-6', 'col-lg-4', 'mb-4');

            const recetaCard = document.createElement('DIV');
            recetaCard.classList.add('card');

            const recetaImagen = document.createElement('IMG');
            recetaImagen.classList.add('card-img-top');
            recetaImagen.src = strMealThumb ?? receta.img;

            const recetaCardBody = document.createElement('DIV');
            recetaCardBody.classList.add('card-body', 'p-4');

            const recetaHeading = document.createElement('H3');
            recetaHeading.classList.add('card-title', 'fw-bold', 'fs-5');
            recetaHeading.textContent = strMeal ?? receta.titulo;

            const recetaButton = document.createElement('BUTTON');
            recetaButton.classList.add('btn-receta', 'w-100', 'mt-2');
            recetaButton.textContent = 'Ver Receta';
            recetaButton.onclick = () => seleccionarReceta(idMeal ?? receta.id);

            recetaCardBody.appendChild(recetaHeading);
            recetaCardBody.appendChild(recetaButton);
            recetaCard.appendChild(recetaImagen);
            recetaCard.appendChild(recetaCardBody);
            recetaContenedor.appendChild(recetaCard);
            resultado.appendChild(recetaContenedor);
        })
    }

    function seleccionarReceta(id) {
        const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => mostrarRecetaModal(resultado.meals[0]))
    }

    function mostrarRecetaModal(receta) {
        const { idMeal, strInstructions, strMeal, strMealThumb } = receta;
        const modalTitle = document.querySelector('.modal .modal-title');
        const modalBody = document.querySelector('.modal .modal-body');

        modalTitle.textContent = strMeal;
        modalBody.innerHTML = `
            <img class="img-fluid rounded-4 shadow mb-3" src="${strMealThumb}" alt="${strMeal}" />
            <h4 class="my-3 fw-bold">Instrucciones</h4>
            <p>${strInstructions}</p>
            <h4 class="my-3 fw-bold">Ingredientes</h4>
        `;

        const listGroup = document.createElement('UL');
        listGroup.classList.add('list-group', 'list-group-flush');

        for(let i = 1; i <= 20; i++ ) {
            if(receta[`strIngredient${i}`]) {
                const ingrediente = receta[`strIngredient${i}`];
                const cantidad = receta[`strMeasure${i}`];
                const ingredienteLi = document.createElement('LI');
                ingredienteLi.classList.add('list-group-item');
                ingredienteLi.textContent = `${ingrediente} - ${cantidad}`;
                listGroup.appendChild(ingredienteLi);
            }
        }
        modalBody.appendChild(listGroup);

        const modalFooter = document.querySelector('.modal-footer');
        limpiarHtml(modalFooter);

        const btnFavorito = document.createElement('BUTTON');
        const existe = existeStorage(idMeal);
        btnFavorito.classList.add('btn', 'btn-lg', 'flex-grow-1');
        btnFavorito.classList.add(existe ? 'btn-danger' : 'btn-success');
        btnFavorito.textContent = existe ? 'Eliminar de Favoritos' : 'Guardar Favorito';

        btnFavorito.onclick = function() {
            if(existeStorage(idMeal)) {
                eliminarFavorito(idMeal);
                mostrarToast('Receta eliminada correctamente', 'error');
                modal.hide();
                return;
            }
            agregarFavorito({ id: idMeal, titulo: strMeal, img: strMealThumb });
            mostrarToast('Receta guardada en favoritos', 'success');
            modal.hide();
        }

        const btnCerrar = document.createElement('BUTTON');
        btnCerrar.classList.add('btn', 'btn-secondary', 'btn-lg');
        btnCerrar.textContent = 'Cerrar';
        btnCerrar.onclick = () => modal.hide();

        modalFooter.appendChild(btnFavorito);
        modalFooter.appendChild(btnCerrar);
        modal.show();
    }

    function agregarFavorito(receta) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        localStorage.setItem('favoritos', JSON.stringify([...favoritos, receta]));
    }

    function eliminarFavorito(id) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        localStorage.setItem('favoritos', JSON.stringify(favoritos.filter(f => f.id !== id)));
        if(favoritosDiv) obtenerFavoritos(); 
    }

    function existeStorage(id) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        return favoritos.some(f => f.id === id);
    }

    function mostrarToast(mensaje, tipo) {
        const toastDiv = document.querySelector('#toast');
        const toastBody = document.querySelector('.toast-body');

        toastDiv.classList.remove('toast-success', 'toast-danger');
        toastDiv.classList.add(tipo === 'success' ? 'toast-success' : 'toast-danger');
        
        toastBody.textContent = mensaje;
        const toast = new bootstrap.Toast(toastDiv);
        toast.show();
    }

    function obtenerFavoritos() {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        if(favoritos.length) {
            mostrarRecetas(favoritos);
            return;
        } 
        limpiarHtml(resultado);
        const noFavoritos = document.createElement('P');
        noFavoritos.textContent = 'Aún no has guardado favoritos';
        noFavoritos.classList.add('fs-4', 'text-center', 'mt-5');
        resultado.appendChild(noFavoritos);
    }

    function limpiarHtml(selector) {
        while(selector.firstChild) { selector.removeChild(selector.firstChild); }
    }
}
document.addEventListener('DOMContentLoaded', iniciarApp);