/* SPDX-License-Identifier: MPL-2.0
 * Copyright (C) 2026 Laurens (@profikid)
 * Backport of fm1-base e75b072edfb74d3943359ab8e216799452e51759,
 * copyright corrected in 33cb4073d72ade5215b7ab8197c0f00242ded0a6.
 * Only the two upstream-approved 1 MiB SPI NOR parts are writable. */
#ifndef FM1B_FLASH_OK_H
#define FM1B_FLASH_OK_H
#define FM1B_FLASH_JEDEC_OK(id) ((id) == 0x856014u || (id) == 0xB36014u)
#endif
