const {
    SlashCommandBuilder,
    ChannelType,
    PermissionFlagsBits,
    MessageFlags,
    ContainerBuilder,
    MediaGalleryBuilder
} = require('discord.js');
const { getEmoji } = require('../../UI/emojis/emoji');
const config = require('../../config.js');

const data = new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Post a styled announcement in a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(option => option
        .setName('channel')
        .setDescription('Where to post the announcement')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true))
    .addStringOption(option => option
        .setName('title')
        .setDescription('Announcement heading')
        .setMaxLength(100)
        .setRequired(true))
    .addStringOption(option => option
        .setName('message')
        .setDescription('Announcement text')
        .setMaxLength(4000)
        .setRequired(true))
    .addRoleOption(option => option
        .setName('ping')
        .setDescription('Optional role to mention')
        .setRequired(false))
    .addStringOption(option => option
        .setName('image')
        .setDescription('Optional HTTPS image URL to display')
        .setMaxLength(1000)
        .setRequired(false));

function buildAnnouncement(title, message, roleId = null, imageUrl = null) {
    const icon = getEmoji('announcement') || getEmoji('info') || '📢';
    const container = new ContainerBuilder().setAccentColor(0x102A56);

    if (roleId) {
        container.addTextDisplayComponents(text => text.setContent(`<@&${roleId}>`));
        container.addSeparatorComponents(separator => separator);
    }

    container
        .addTextDisplayComponents(text => text.setContent(`# ${icon} ${title}`))
        .addSeparatorComponents(separator => separator)
        .addTextDisplayComponents(text => text.setContent(message));

    if (imageUrl) {
        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(item => item.setURL(imageUrl))
        );
    }

    container
        .addSeparatorComponents(separator => separator)
        .addTextDisplayComponents(text => text.setContent('**KAAJU 💤**  •  Official Announcement'));

    return container;
}

module.exports = {
    data,
    ownerOnly: true,
    permissions: '0',
    run: async (client, interaction) => {
        const developerIds = (Array.isArray(config.ownerID) ? config.ownerID : [config.ownerID])
            .filter(id => typeof id === 'string' && id.trim().length > 0);
        if (!developerIds.includes(interaction.user.id)) {
            return interaction.reply({
                content: '🔒 This command is restricted to Kaaju 💤 developers.',
                flags: MessageFlags.Ephemeral
            });
        }

        if (!interaction.inGuild()) {
            return interaction.reply({
                content: 'This command can only be used in a server.',
                flags: MessageFlags.Ephemeral
            });
        }

        const channel = interaction.options.getChannel('channel', true);
        const title = interaction.options.getString('title', true).trim();
        const message = interaction.options.getString('message', true).trim();
        const role = interaction.options.getRole('ping');
        const imageUrl = interaction.options.getString('image');

        if (!title || !message) {
            return interaction.reply({
                content: 'Please provide both an announcement title and message.',
                flags: MessageFlags.Ephemeral
            });
        }

        if (imageUrl) {
            try {
                const parsed = new URL(imageUrl);
                if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
                    throw new Error('Invalid image URL');
                }
            } catch {
                return interaction.reply({
                    content: 'Please provide a valid HTTPS image URL.',
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        const botMember = interaction.guild.members.me ||
            await interaction.guild.members.fetchMe().catch(() => null);
        const permissions = channel.permissionsFor(botMember);

        if (!permissions?.has(PermissionFlagsBits.ViewChannel) ||
            !permissions?.has(PermissionFlagsBits.SendMessages)) {
            return interaction.reply({
                content: `I need **View Channel** and **Send Messages** permissions in <#${channel.id}>.`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (role && !role.mentionable &&
            !interaction.memberPermissions?.has(PermissionFlagsBits.MentionEveryone)) {
            return interaction.reply({
                content: 'That role is not mentionable. Enable **Allow anyone to @mention this role** or grant me Mention Everyone permission.',
                flags: MessageFlags.Ephemeral
            });
        }

        const announcement = buildAnnouncement(title, message, role?.id || null, imageUrl || null);
        const payload = {
            components: [announcement],
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: role
                ? { parse: [], roles: [role.id], users: [], repliedUser: false }
                : { parse: [], roles: [], users: [], repliedUser: false }
        };

        try {
            const posted = await channel.send(payload);
            const success = getEmoji('success') || '✅';
            return interaction.reply({
                content: `${success} Announcement published in <#${channel.id}>. [Jump to message](${posted.url})`,
                flags: MessageFlags.Ephemeral
            });
        } catch (error) {
            console.error('[ ANNOUNCE ] Failed to publish announcement:', error);
            return interaction.reply({
                content: 'I could not publish the announcement. Please check my channel permissions and try again.',
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
