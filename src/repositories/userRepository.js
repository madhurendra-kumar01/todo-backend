import { db } from '../prisma/db.ts';

export const findByEmail = async (email) => {
    return db.orm.public.User
        .where({ email })
        .first();
};

export const createUser = async (data) => {
    return db.orm.public.User.create(data);
};

export const findById = async (id) => {
    return db.orm.public.User
        .where({ id })
        .first();
};