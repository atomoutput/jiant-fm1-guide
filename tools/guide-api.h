/* SPDX-License-Identifier: GPL-3.0-only
 * JIANT FM Field Guide: one export for the guide's live screen explainer, appended to felucca_web.c (as the site's
 * workflow appends its own APIs). It returns the footer's breadcrumb, "SECTION · GROUP · page" (Latin-1 0xB7 dots),
 * the same text ui_draw.c's foot_crumbs draws, so the guide can say which page the emulator is on. */
EXPORT const char *web_crumb(void)
{
    static char b[48];
    foot_crumbs(b, sizeof b);
    return b;
}
