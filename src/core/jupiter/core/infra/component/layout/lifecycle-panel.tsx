import { Box, Stack } from "@mui/material";
import type { PropsWithChildren } from "react";

import { useBigScreen } from "#/core/infra/component/use-big-screen";

export function LifecyclePanel(props: PropsWithChildren) {
  const isBigScreen = useBigScreen();
  return (
    <Box
      sx={{
        paddingTop: "4rem",
        width: "100%",
        maxWidth: "480px",
        marginLeft: "auto",
        marginRight: "auto",
        height: `calc(var(--vh, 1vh) * 100 - env(safe-area-inset-top) - ${
          isBigScreen ? "4rem" : "3.5rem"
        })`,
        overflowY: "auto",
        paddingLeft: "1rem",
        paddingRight: "1rem",
        alignSelf: "center",
      }}
    >
      <Stack spacing={2}>
        {props.children}
        <Box sx={{ height: "4rem" }}></Box>
      </Stack>
    </Box>
  );
}
