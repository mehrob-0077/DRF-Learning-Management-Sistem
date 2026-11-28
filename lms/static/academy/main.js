const byId = id => document.getElementById(id);
const filters = byId('filters');
const modal = byId('modal');
const content = byId('modal-content');
const categoryNames = new Map(Array.from(filters.elements.category.options, option => [option.value, option.textContent]));
let tokens = JSON.parse(sessionStorage.getItem('academy-session') || 'null');
let catalogRequest;

function node(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

function setSession(value) {
    tokens = value;
    if (value) sessionStorage.setItem('academy-session', JSON.stringify(value));
    else sessionStorage.removeItem('academy-session');
    updateNav();
}

function updateNav() {
    for (const id of ['create', 'profile', 'logout']) byId(id).hidden = !tokens;
    for (const id of ['login', 'register']) byId(id).hidden = Boolean(tokens);
}

async function api(path, {data, authorized = false, signal} = {}) {
    const headers = {'Accept': 'application/json'};
    const multipart = data instanceof FormData;
    if (data && !multipart) headers['Content-Type'] = 'application/json';
    if (authorized && tokens) headers.Authorization = 'Bearer ' + tokens.access;
    const response = await fetch(path, {
        method: data ? 'POST' : 'GET', headers, signal,
        body: multipart ? data : data ? JSON.stringify(data) : undefined
    });
    const payload = await response.json().catch(() => null);
    if (response.ok && payload) return payload;
    if (authorized && response.status === 401) {
        setSession(null);
        throw new Error('Муҳлати воридшавӣ гузашт. Аз нав ворид шав.');
    }
    const details = payload && Object.entries(payload)
        .map(([key, value]) => Array.isArray(value) ? key + ' — ' + value.join(' ') : value)
        .join(' ');
    throw new Error(details || 'Дархост иҷро нашуд. Боз кӯшиш кун.');
}

function show(title, ...children) {
    byId('modal-title').textContent = title;
    content.replaceChildren(...children);
    if (!modal.open) modal.showModal();
}

function courseCard(course) {
    const card = node('article', '', 'card');
    const name = course.name || 'Курс';
    const cover = node('div', '', 'cover');
    const initials = node('span', name.trim().slice(0, 2).toUpperCase());
    initials.setAttribute('aria-hidden', 'true');
    cover.append(initials);
    const category = categoryNames.get(String(course.category));
    if (category) cover.append(node('small', category));
    const body = node('div', '', 'card-body');
    const footer = node('div', '', 'card-foot');
    const button = node('button', 'Тафсилот', 'outline');
    const price = course.price + ' сомонӣ';
    button.addEventListener('click', () => show(name,
        node('p', course.description || 'Тавсиф дастрас нест.', 'description'),
        node('strong', price)));
    footer.append(node('strong', price), button);
    body.append(node('h3', name), node('p', course.description || '', 'summary'), footer);
    card.append(cover, body);
    return card;
}

async function loadCourses() {
    catalogRequest?.abort();
    const request = new AbortController();
    catalogRequest = request;
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(filters)) {
        if (value.trim()) query.set(key, value.trim());
    }
    byId('clear-filters').hidden = !query.size;
    byId('status').textContent = 'Курсҳо бор мешаванд…';
    byId('count').textContent = '';
    byId('courses').replaceChildren();
    try {
        const result = await api('/lms/course/?' + query, {signal: request.signal});
        if (request.signal.aborted) return;
        const courses = Array.isArray(result) ? result : result.results;
        byId('count').textContent = (result.count ?? courses.length) + ' курс';
        byId('status').textContent = courses.length ? '' : query.size ? 'Курси мувофиқ ёфт нашуд. Ҷустуҷӯро дигар кун.' : 'Ҳоло курс дастрас нест.';
        byId('courses').replaceChildren(...courses.map(courseCard));
    } catch (error) {
        if (!request.signal.aborted) byId('status').textContent = 'Курсҳоро бор карда натавонистем. Дубора ҷустуҷӯ кун.';
    }
}

function credentialsForm(register) {
    const form = document.createElement('form');
    const message = node('p', '', 'message');
    message.setAttribute('role', 'alert');
    for (const [name, label] of [['username', 'Номи корбар'], ['password', 'Парол'], ...(register ? [['password2', 'Такрори парол']] : [])]) {
        const field = node('label', label);
        const input = document.createElement('input');
        input.name = name;
        input.required = true;
        input.type = name === 'username' ? 'text' : 'password';
        input.autocomplete = name === 'username' ? 'username' : register ? 'new-password' : 'current-password';
        field.append(input);
        form.append(field);
    }
    const title = register ? 'Сабти ном' : 'Ворид шудан';
    const submit = node('button', title, 'solid');
    form.append(message, submit);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        if (register && data.password !== data.password2) {
            message.textContent = 'Паролҳо яксон нестанд.';
            return;
        }
        submit.disabled = true;
        message.textContent = '';
        try {
            if (register) await api('/accounts/register/', {data});
            setSession(await api('/accounts/login/', {data: {username: data.username, password: data.password}}));
            if (form.isConnected) modal.close();
        } catch (error) {
            message.textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    });
    show(title, form);
}

filters.addEventListener('submit', event => {
    event.preventDefault();
    loadCourses();
});
filters.elements.category.addEventListener('change', loadCourses);
byId('clear-filters').addEventListener('click', () => {
    filters.reset();
    loadCourses();
    filters.elements.search.focus();
});
byId('close').addEventListener('click', () => modal.close());
byId('login').addEventListener('click', () => credentialsForm(false));
byId('register').addEventListener('click', () => credentialsForm(true));

function field(name, caption, input) {
    const label = node('label', caption);
    input.name = name;
    input.required = true;
    label.append(input);
    return label;
}

function textInput(type = 'text') {
    const input = document.createElement('input');
    input.type = type;
    return input;
}

function selectItems(items, placeholder) {
    const select = document.createElement('select');
    select.append(new Option(placeholder, ''));
    for (const item of items) select.append(new Option(item.name, item.id));
    return select;
}

function creationForm(title, fields, path, {multipart = false, saved, back} = {}) {
    const form = document.createElement('form');
    const message = node('p', '', 'message');
    message.setAttribute('role', 'alert');
    const submit = node('button', 'Сабт кардан', 'solid');
    const cancel = node('button', 'Ба интихоб баргаштан', 'outline');
    cancel.type = 'button';
    cancel.addEventListener('click', back);
    form.append(...fields, message, submit, cancel);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        submit.disabled = true;
        message.textContent = '';
        const body = new FormData(form);
        if (multipart) body.set('is_active', 'true');
        try {
            const item = await api(path, {
                data: multipart ? body : Object.fromEntries(body),
                authorized: true
            });
            saved?.(item);
            if (modal.open && form.isConnected) show(title, node('p', 'Сабт шуд.'), cancel);
        } catch (error) {
            message.textContent = error.message;
        } finally {
            submit.disabled = false;
        }
    });
    show(title, form);
}

function openCreationMenu(staff) {
    const back = () => openCreationMenu(staff);
    const actions = node('div', '', 'create-actions');
    function action(label, callback) {
        const button = node('button', label, 'outline');
        button.addEventListener('click', callback);
        actions.append(button);
    }

    action('Курс', async () => {
        const loading = node('p', 'Категорияҳо ва видеоҳо бор мешаванд…');
        show('Курси нав', loading);
        try {
            const [categories, videos] = await Promise.all([
                api('/lms/category/', {authorized: true}),
                api('/lms/video/', {authorized: true})
            ]);
            if (!modal.open || !loading.isConnected) return;
            if (!categories.length || !videos.length) {
                const button = node('button', 'Ба интихоб баргаштан', 'outline');
                button.addEventListener('click', back);
                show('Курси нав', node('p', staff
                    ? 'Аввал як категория ва як видео илова кун.'
                    : 'Барои сохтани курс категория ва видео лозиманд. Аз админ хоҳиш кун, ки онҳоро илова кунад.'), button);
                return;
            }
            const name = textInput();
            name.maxLength = 200;
            const description = document.createElement('textarea');
            description.rows = 4;
            const price = textInput('number');
            price.min = '0';
            price.step = '0.01';
            creationForm('Курси нав', [
                field('name', 'Номи курс', name),
                field('description', 'Тавсиф', description),
                field('category', 'Категория', selectItems(categories, 'Категорияро интихоб кун')),
                field('video', 'Видео', selectItems(videos, 'Видеоро интихоб кун')),
                field('price', 'Нарх (сомонӣ)', price)
            ], '/lms/course/create', {back, saved: item => {
                const id = String(item.category);
                if (!categoryNames.has(id)) {
                    const category = categories.find(entry => String(entry.id) === id);
                    if (category) {
                        categoryNames.set(id, category.name);
                        filters.elements.category.append(new Option(category.name, id));
                    }
                }
                filters.reset();
                loadCourses();
            }});
        } catch (error) {
            if (loading.isConnected) loading.textContent = error.message;
        }
    });

    if (staff) {
        action('Категория', () => {
            const name = textInput();
            name.maxLength = 200;
            creationForm('Категорияи нав', [field('name', 'Номи категория', name)],
                '/lms/category/create/', {back});
        });
        action('Видео', () => {
            const name = textInput();
            name.maxLength = 200;
            const video = textInput('file');
            video.accept = 'video/*';
            creationForm('Видеои нав', [field('name', 'Номи видео', name), field('video', 'Файли видео', video)],
                '/lms/video/create', {back, multipart: true});
        });
    }
    show('Илова кардан', actions);
}

byId('create').addEventListener('click', async () => {
    const loading = node('p', 'Имкониятҳо бор мешаванд…');
    show('Илова кардан', loading);
    try {
        const profile = await api('/accounts/profil/', {authorized: true});
        if (modal.open && loading.isConnected) openCreationMenu(profile.is_staff);
    } catch (error) {
        if (loading.isConnected) loading.textContent = error.message;
    }
});

byId('profile').addEventListener('click', async () => {
    const loading = node('p', 'Профил бор мешавад…');
    show('Профил', loading);
    try {
        const profile = await api('/accounts/profil/', {authorized: true});
        if (!modal.open || !loading.isConnected) return;
        const courses = node('ul', '', 'profile-list');
        for (const course of profile.created_courses || []) courses.append(node('li', course.name));
        show('Профил', node('p', profile.username), node('p', 'Баланс: ' + profile.balance + ' сомонӣ'),
            node('h3', 'Курсҳои сохтаи ман'), courses.children.length ? courses : node('p', 'Ҳоло курс надорӣ.'));
    } catch (error) {
        if (loading.isConnected) loading.textContent = error.message;
    }
});

byId('logout').addEventListener('click', async () => {
    const button = byId('logout');
    button.disabled = true;
    try {
        await api('/accounts/logout/', {data: {refresh: tokens.refresh}, authorized: true});
        setSession(null);
    } catch (error) {
        setSession(null);
        show('Баромадан', node('p', 'Аз ин браузер баромадӣ. ' + error.message));
    } finally {
        button.disabled = false;
    }
});

updateNav();
loadCourses();
