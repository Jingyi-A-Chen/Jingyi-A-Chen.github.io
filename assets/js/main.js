import { about, advisors, education, honors, profile, publications, service } from './content.js';

const $ = (selector) => document.querySelector(selector);

function link({ label, name, url }) {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.textContent = label || name;
    anchor.rel = 'noreferrer';
    return anchor;
}

function renderProfile() {
    document.title = profile.name;
    $('#profile-photo').src = profile.photo;
    $('#profile-photo').alt = `${profile.name} profile photo`;
    $('#name').textContent = profile.name;
    $('#location').textContent = profile.location;
    $('#email').href = `mailto:${profile.email}`;
    $('#email span').textContent = profile.email;
    $('#github').href = profile.github;
}

function renderAbout() {
    const container = $('#about-text');
    container.append(about.introduction, ' ', link(profile.department), ' at the ',
        link(profile.affiliation), ' (HKUST), advised by ');
    advisors.forEach((advisor, index) => {
        if (index > 0) container.append(' and ');
        container.append('Prof.\u00a0', link(advisor));
    });
    container.append('.');
    $('#research').textContent = about.research;
}

function renderEducation() {
    const list = $('#education-list');
    education.forEach((item) => {
        const row = document.createElement('li');
        row.innerHTML = `<span>${item.period}</span><strong>${item.degree}</strong>`;
        const school = link({ label: item.institution, url: item.url });
        row.append(school);
        list.append(row);
    });
}

function renderPublications() {
    const list = $('#publication-list');
    publications.forEach((item) => {
        const row = document.createElement('li');

        const venue = document.createElement('div');
        venue.className = 'publication-venue';
        const label = document.createElement('abbr');
        label.textContent = item.venue;
        label.title = item.venueTitle;
        venue.append(label, item.year);
        row.append(venue);

        const title = link({ label: item.title, url: item.url });
        title.className = 'publication-title';
        row.append(title);

        const authors = document.createElement('span');
        item.authors.split(', ').forEach((name, index) => {
            if (index) authors.append(', ');
            if (name === profile.name) {
                const author = document.createElement('strong');
                author.textContent = name;
                authors.append(author);
            } else {
                authors.append(name);
            }
        });
        row.append(authors);
        list.append(row);
    });
}

function renderService() {
    const list = $('#service-list');
    service.forEach((item) => {
        const row = document.createElement('li');
        row.append(link(item), item.role);
        list.append(row);
    });
}

function renderHonors() {
    const list = $('#honors-list');
    honors.forEach((item) => {
        const row = document.createElement('li');
        const distinction = document.createElement('span');
        distinction.textContent = item.distinction;
        row.append(distinction, item.event);
        if (item.date) row.append(` · ${item.date}`);
        list.append(row);
    });
}

renderProfile();
renderAbout();
renderPublications();
renderService();
renderEducation();
renderHonors();
