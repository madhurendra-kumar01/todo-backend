import { db } from '../prisma/db.ts';

export const findAllByUser = async (userId) => {
    return db.orm.public.Todo
        .where({ userId })
        .all();
};

export const findByIdAndUser = async (id, userId) => {
    return db.orm.public.Todo
        .where({ id })
        .where({ userId })
        .first();
};

export const createForUser = async (data) => {
    return db.orm.public.Todo.create(data);
};

export const updateForUser = async (id, userId, data) => {
    return db.orm.public.Todo
        .where({ id })
        .where({ userId })
        .updateFirst(data);
};

export const deleteForUser = async (id, userId) => {
    return db.orm.public.Todo
        .where({ id })
        .where({ userId })
        .deleteFirst();
};