export default function crudRepository(model) {
  return {
    create: (data) => model.create(data),

    getAll: () => model.find().select('-password'),

    getById: (id) => model.findById(id),

    delete: (id) => model.findByIdAndDelete(id),

    update: (id, data) =>
      model.findByIdAndUpdate(id, data, {
        returnDocument: 'after',
        runValidators: true
      })
  };
}
