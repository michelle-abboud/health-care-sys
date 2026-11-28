require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');

const connectDB = require('./config/database');
const seedAdmin = require('./utils/seedAdmin');
const { flash } = require('./middleware/flash');
const { attachUser } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const { securityHeaders } = require('./middleware/security');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));
app.use(securityHeaders);                                                  
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use(flash);
app.use(attachUser);


app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.timeAgo = (date) => {
    const mins = Math.round((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours} h ago`;
    return `${Math.round(hours / 24)} d ago`;
  };
  next();
});

app.get('/health', (req, res) => res.send('ok'));
app.get('/', (req, res) => res.redirect(req.user ? '/dashboard' : '/login'));

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/dashboard'));
app.use('/', require('./routes/care'));
app.use('/doctors', require('./routes/doctors'));
app.use('/patients', require('./routes/patients'));
app.use('/drugs', require('./routes/drugs'));
app.use('/companies', require('./routes/companies'));
app.use('/pharmacies', require('./routes/pharmacies'));
app.use('/relationships', require('./routes/relationships'));
app.use('/users', require('./routes/users'));

app.use((req, res, next) => next({ status: 404, message: 'Page not found' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

connectDB()
  .then(seedAdmin)
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
