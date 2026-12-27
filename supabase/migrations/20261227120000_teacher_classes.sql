-- Classes that the teacher adds. A class is kept like a family: one code, and
-- the children in it. It has no parent's account, so no email and no password.
alter table families add column is_class boolean not null default false;
alter table families alter column email drop not null;
alter table families alter column password_hash drop not null;
alter table families add constraint families_can_sign_in check (is_class or (email is not null and password_hash is not null));

-- When the teacher said they have the parent's permission for this child.
alter table kids add column permission_at timestamptz;
