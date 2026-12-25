#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include "../tools/blackhole_flash_ok.h"
int main(void) {
    assert(FM1B_FLASH_JEDEC_OK(0x856014u)); /* Puya P25Q80 */
    assert(FM1B_FLASH_JEDEC_OK(0xB36014u)); /* UC25HQ80 */
    const uint32_t rejected[] = {0, 0xFFFFFFu, 0xEF4016u, 0xC84019u, 0x856015u, 0xB36015u};
    for (unsigned i = 0; i < sizeof rejected/sizeof rejected[0]; i++) assert(!FM1B_FLASH_JEDEC_OK(rejected[i]));
    puts("Blackhole flash JEDEC: both known 1 MiB chips accepted; unknown parts rejected");
    return 0;
}
