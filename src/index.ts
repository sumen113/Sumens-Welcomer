import { App } from "@slack/bolt";
import type { BlockButtonAction } from "@slack/bolt";
import { config } from "dotenv";
import { VercelReceiver } from "@vercel/slack-bolt"

config();

const receiver = new VercelReceiver();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
    receiver,
    deferInitialization: true

});

app.event('member_joined_channel', async ({ event, say, client }) => {
    if (event.channel === process.env.Channel_ID) {
        const response = await say({
            text: `NEW USER ALERT: <@${event.user}> HAS JOINED THE CHANNEL, WELCOME THEM`,
            blocks: [
                {
                    type: 'section',
                    text: {
                        type: 'mrkdwn',
                        text: `NEW USER ALERT: <@${event.user}> HAS JOINED THE CHANNEL, WELCOME THEM`
                    },
                    accessory: {
                        type: "button",
                        text: {
                            type: "plain_text",
                            text: "Welcome them too!",
                        },
                        value: event.user,
                        action_id: 'welcome_user_button'
                    }
                },
            ],
        });

        if (response.ts) {
            await client.reactions.add({
                name: 'clawd-wave',
                channel: event.channel,
                timestamp: response.ts
            });
        }
    }
});

app.action<BlockButtonAction>('welcome_user_button', async ({ ack, body, action, say }) => {
    await ack();
    const userId = action.value;
    const clickerId = body.user.id;
    await say({
        text: `<@${clickerId}> has welcomed <@${userId}> to the channel!`,
        blocks: [
            {
                type: 'section',
                text: {
                    type: 'mrkdwn',
                    text: `<@${clickerId}> HAS WELCOMED <@${userId}> TO THE CHANNEL!`
                },
                accessory: {
                    type: "image",
                    image_url: "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExd3Y0cWF6N2l0eXh1dWZzcnZvNnBrcGNtZW96aDJuMDkzeWR6dGxtbCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/qGvmdlfJ0FtBSwxqA3/giphy.gif",
                    alt_text: 'welcome gif'
                }
            },
        ],
    });
});

export default {fetch: receiver.fetch};