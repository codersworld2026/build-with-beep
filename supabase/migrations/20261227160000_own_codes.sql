-- Every child the teacher adds gets their own code, such as FROG-MOON-4829.
-- It takes them straight to their workshop, so they need no secret pictures.
alter table kids add column code text unique;
alter table kids alter column secret_hash drop not null;
alter table kids add constraint kids_can_sign_in check (code is not null or secret_hash is not null);
