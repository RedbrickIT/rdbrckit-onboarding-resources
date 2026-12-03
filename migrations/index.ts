import * as migration_20260827_001405_initial from './20260827_001405_initial';
import * as migration_20260827_212420_remove_media_uploads from './20260827_212420_remove_media_uploads';
import * as migration_20261203_214306_add_reset_password_requested_at from './20261203_214306_add_reset_password_requested_at';

export const migrations = [
  {
    up: migration_20260827_001405_initial.up,
    down: migration_20260827_001405_initial.down,
    name: '20260827_001405_initial',
  },
  {
    up: migration_20260827_212420_remove_media_uploads.up,
    down: migration_20260827_212420_remove_media_uploads.down,
    name: '20260827_212420_remove_media_uploads',
  },
  {
    up: migration_20261203_214306_add_reset_password_requested_at.up,
    down: migration_20261203_214306_add_reset_password_requested_at.down,
    name: '20261203_214306_add_reset_password_requested_at'
  },
];
