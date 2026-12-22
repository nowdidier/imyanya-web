import React from "react";
import { Fab, Stack, Tooltip } from "@mui/material";
import { FaTelegramPlane, FaWhatsapp } from "react-icons/fa";

import {
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "./configs/constants";
import { useOptionalCommunityJoin } from "./components/CommunityJoinGate";

export const WhatsAppContactButton = () => {
  const communityJoin = useOptionalCommunityJoin();
  const whatsappHref = getWhatsAppContactUrl();
  const telegramHref = getTelegramContactUrl();

  if (!whatsappHref && !telegramHref) {
    return null;
  }

  const handleOpenGate = (platform, url) => (event) => {
    if (communityJoin?.openCommunityJoin) {
      event.preventDefault();
      communityJoin.openCommunityJoin({
        platform,
        url,
        source: `floating-${platform}-btn`,
      });
    }
  };

  return (
    <Stack
      direction="column"
      spacing={{ xs: 1, sm: 1.25 }}
      sx={{
        position: "fixed",
        right: { xs: 12, md: 24 },
        bottom: { xs: 96, sm: 92, md: 24 },
        zIndex: 2000,
      }}
    >
      {telegramHref && (
        <Tooltip title="Telegram channel (read rules & MoMo Pay 156833 info first)" placement="left" arrow>
          <Fab
            component="a"
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenGate("telegram", telegramHref)}
            size="medium"
            aria-label="Join Telegram channel for direct jobs (read rules first)"
            data-testid="floating-telegram-btn"
            sx={{
              color: "common.white",
              backgroundColor: "#229ED9",
              boxShadow: "0 10px 24px rgba(34, 158, 217, 0.35)",
              "&:hover": {
                backgroundColor: "#1b89be",
                transform: "translateY(-2px)",
                boxShadow: "0 14px 28px rgba(34, 158, 217, 0.45)",
              },
              transition: "all 0.2s ease-in-out",
            }}
          >
            <FaTelegramPlane size={22} />
          </Fab>
        </Tooltip>
      )}

      {whatsappHref && (
        <Tooltip title="WhatsApp group (read rules & MoMo Pay 156833 info first)" placement="left" arrow>
          <Fab
            component="a"
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenGate("whatsapp", whatsappHref)}
            aria-label="Join our WhatsApp group for direct jobs (read rules first)"
            data-testid="floating-whatsapp-btn"
            sx={{
              color: "common.white",
              backgroundColor: "#25D366",
              boxShadow: "0 10px 24px rgba(37, 211, 102, 0.35)",
              "&:hover": {
                backgroundColor: "#1ebe5d",
                transform: "translateY(-2px)",
                boxShadow: "0 14px 28px rgba(37, 211, 102, 0.42)",
              },
              transition: "all 0.2s ease-in-out",
            }}
          >
            <FaWhatsapp size={28} />
          </Fab>
        </Tooltip>
      )}
    </Stack>
  );
};
