-- La duración medida del curso es 3,25 h: con un decimal el certificado diría 3,3.
alter table public.certificados alter column horas type numeric(4, 2);
