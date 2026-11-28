const { logAudit } = require('../utils/audit');
const { setFlash } = require('../middleware/flash');


function pluralOf(name) {
  const n = name.toLowerCase();
  return n.endsWith('y') ? `${n.slice(0, -1)}ies` : `${n}s`;
}


module.exports = function crud(Model, name, populate = [], protectedFields = [], formData = null, options = {}) {
  const singular = name.toLowerCase();
  const plural = pluralOf(name);
  const basePath = `/${plural}`;

  const strip = (body) => {
    const clean = { ...body };
    delete clean._id;
    delete clean.__v;
    protectedFields.forEach((f) => delete clean[f]);

    for (const key of Object.keys(clean)) {
      const type = Model.schema.path(key);
      if (type && type.instance === 'ObjectId' && clean[key] === '') clean[key] = null;
    }
    return clean;
  };
  const withPopulate = (q) => (populate.length ? q.populate(populate) : q);
  const notFound = () => ({ status: 404, message: `${name} not found` });
  const extras = async () => (formData ? formData() : {});


  const safeFilter = (query) => {
    const filter = {};
    for (const [key, value] of Object.entries(query)) {
      if (Model.schema.path(key) && typeof value === 'string') filter[key] = value;
    }
    return filter;
  };

  return {
    // ----- pages that only display a form -----
    newForm: async (req, res, next) => {
      try {
        res.render(`${plural}/create`, await extras());
      } catch (err) { next(err); }
    },

    editForm: async (req, res, next) => {
      try {
        const doc = await withPopulate(Model.findById(req.params.id));
        if (!doc) return next(notFound());
        res.render(`${plural}/edit`, { [singular]: doc, ...(await extras()) });
      } catch (err) { next(err); }
    },

    deleteForm: async (req, res, next) => {
      try {
        const doc = await Model.findById(req.params.id);
        if (!doc) return next(notFound());
        res.render(`${plural}/delete`, { [singular]: doc });
      } catch (err) { next(err); }
    },

    // ----- CRUD actions -----
    create: async (req, res, next) => {
      try {
        const body = strip(req.body);
        const doc = await Model.create(body);
        if (options.afterCreate) await options.afterCreate(req, doc);
        await logAudit(name, doc._id, 'CREATE', body);
        setFlash(res, 'success', `${name} created.`);
        res.redirect(basePath);
      } catch (err) { next(err); }
    },

    getAll: async (req, res, next) => {
      try {
        const filter = { ...safeFilter(req.query), ...(options.baseFilter ? options.baseFilter(req) : {}) };
        const docs = await withPopulate(Model.find(filter));
        res.render(`${plural}/index`, { [plural]: docs });
      } catch (err) { next(err); }
    },

    getOne: async (req, res, next) => {
      try {
        const doc = await withPopulate(Model.findById(req.params.id));
        if (!doc) return next(notFound());
        res.render(`${plural}/show`, { [singular]: doc });
      } catch (err) { next(err); }
    },

    update: async (req, res, next) => {
      try {
        const body = strip(req.body);
        const before = await Model.findById(req.params.id).lean();
        if (!before) return next(notFound());

        const after = await Model.findByIdAndUpdate(req.params.id, body, {
          new: true,
          runValidators: true,
        }).lean();

        const changes = {};
        for (const key of Object.keys(body)) {
          if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
            changes[key] = { from: before[key], to: after[key] };
          }
        }
        await logAudit(name, after._id, 'UPDATE', changes);
        setFlash(res, 'success', `${name} updated.`);
        res.redirect(`${basePath}/${after._id}`);
      } catch (err) { next(err); }
    },

    remove: async (req, res, next) => {
      try {
        const doc = await Model.findByIdAndDelete(req.params.id);
        if (!doc) return next(notFound());
        await logAudit(name, doc._id, 'DELETE', doc.toObject());
        setFlash(res, 'success', `${name} deleted.`);
        res.redirect(basePath);
      } catch (err) { next(err); }
    },
  };
};
