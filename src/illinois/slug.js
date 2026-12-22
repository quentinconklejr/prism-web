// "Champaign County" -> champaign-county. Used for /illinois/<slug>.
export const slugOf = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
