const {
    SlashCommandBuilder,
    ChannelType,
    PermissionFlagsBits,
    MessageFlags,
    ContainerBuilder
} = require('discord.js');
const { getEmoji } = require('../../UI/emojis/emoji');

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
        .setRequired(false));

function buildAnnouncement(title, message, roleId = null) {
    const icon = getEmoji('announcement') || getEmoji('info') || '📢';
    const container = new ContainerBuilder();
    if (roleId) container.addTextDisplayComponents(text => text.setContent(`<@&${roleId}>`));
    container
        .addTextDisplayComponents(text => text.setContent(`## ${icon} ${title}`))
        .addSeparatorComponents(separator => separator)
        .addTextDisplayComponents(text => text.setContent(message))
        .addSeparatorComponents(separator => separator)
        .addTextDisplayComponents(text => text.setContent('*Kaaju 💤 • Official Announcement*'));
    return container;
}

module.exports = {
    data,
    permissions: PermissionFlagsBits.ManageGuild,
    run: async (client, interaction) => {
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

        if (!title || !message) {
            return interaction.reply({
                content: 'Please provide both an announcement title and message.',
                flags: MessageFlags.Ephemeral
            });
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

        const announcement = buildAnnouncement(title, message, role?.id || null);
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
