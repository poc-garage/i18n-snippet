const express = require('express');
const i18n = require('i18n');
const geoip = require('geoip-lite');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();

i18n.configure({
  locales: ['en', 'pl', 'de'],
  directory: path.join(__dirname, 'locales'),
  defaultLocale: 'en',
  cookie: 'locale',
  queryParameter: 'lang',
  autoReload: true,
  updateFiles: false
});

app.set('view engine', 'ejs');
app.use(cookieParser());
app.use(i18n.init);
app.use(express.static('public'));

app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const geo = geoip.lookup(ip);
  console.log(`IP: ${ip}, Geo: ${JSON.stringify(geo)}`);
  next();
});

app.get('/', (req, res) => {
  const geo = geoip.lookup(req.ip) || {};
  const city = geo.city || 'Unknown';
  const country = geo.country || 'Unknown';

  res.render('index', {
    welcomeMsg: res.__('welcome'),
    detectedLocation: `${city}, ${country}`,
    currentLang: res.getLocale()
  });
});

app.get('/lang/:lang', (req, res) => {
  res.cookie('locale', req.params.lang);
  res.setLocale(req.params.lang);
  res.redirect('/');
});

app.listen(3000, () => {
  console.log('App running on http://localhost:3000');
});