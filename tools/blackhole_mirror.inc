/* USB display receiver. F0 7D 42 48 op seq [tile lo hi, coding, pixels] F7.
 * APP_SYSEX sees only bytes BETWEEN F0/F7. Never enters OTA or writes flash. */
static uint32_t bh_mirror_seen;
static int bh_mirror_active;
static int bh_mirror_visible(void)
{
    if (bh_mirror_active && (!plat_usb_midi_connected() ||
            plat_ms() - bh_mirror_seen > 3000u)) {
        bh_mirror_active = 0;
        bh_top_signature = bh_key_signature = 0xffffffffu;
    }
    return bh_mirror_active;
}

static int bh_mirror_decode(const uint8_t *p, uint32_t n, uint16_t *pixels)
{
    uint32_t pos = 0, i = 1, k;
    if (!n) return 0;
    if (p[0] == 1u) {
        while (i + 4u <= n) {
            uint32_t count = p[i++], c = p[i++];
            c |= (uint32_t)p[i++] << 7;
            c |= (uint32_t)p[i++] << 14;
            if (!count || c > 65535u || count > 256u - pos) return 0;
            while (count--) pixels[pos++] = (uint16_t)c;
        }
        return i == n && pos == 256u;
    }
    if (p[0] != 0u || n != 1u + 512u + 74u) return 0;
    { uint8_t raw[512]; uint32_t j = 0;
        while (j < 512u) {
            uint32_t high = p[i++];
            for (k = 0; k < 7u && j < 512u; ++k)
                raw[j++] = p[i++] | ((high >> k & 1u) << 7);
        }
        for (j = 0; j < 256u; ++j)
            pixels[j] = (uint16_t)(raw[2*j] | (uint16_t)raw[2*j+1] << 8);
    }
    return i == n;
}

int app_sysex(const uint8_t *p, uint32_t n)
{
    uint32_t op, seq, tile, i;
    uint16_t pixels[256];
    if (n < 5u || p[0] != 0x7du || p[1] != 0x42u || p[2] != 0x48u) return 0;
    op = p[3]; seq = p[4];
    if (!plat_usb_midi_connected()) return 1;
    if (op == 1u && n == 5u) {
        bh_mirror_active = 1;
        bh_intro_state = BH_CONTROLLER;
        lcd_fill(0, 0, 240, 240, 0);
    } else if (op == 2u && n == 5u) {
        bh_mirror_active = 0;
        bh_top_signature = bh_key_signature = 0xffffffffu;
    } else if (op == 3u && n == 5u && bh_mirror_active) {
        /* keepalive; no LCD writes */
    } else if (op == 4u && n >= 9u && bh_mirror_active) {
        tile = p[5] | (uint32_t)p[6] << 7;
        if (tile >= 225u || !bh_mirror_decode(p+7, n-7, pixels)) return 1;
        cv_begin(16, 16, 0); /* synchronizes prior asynchronous LCD DMA */
        for (i = 0; i < 256u; ++i) cv_px[i] = swap16(pixels[i]);
        cv_blit((tile % 15u) * 16u, (tile / 15u) * 16u);
    } else return 1;
    bh_mirror_seen = plat_ms();
    /* ACK only on USB; channel 16 CC103 never goes to the emulated synth. */
    plat_midi_send(pkt3(0xbfu, 103u, seq), TO_USB);
    return 1;
}
