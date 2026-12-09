import {
  Card,
  CardActions,
  CardContent,
  Stack,
  Typography,
  styled,
} from "@mui/material";
import { Form } from "@remix-run/react";
import type { PropsWithChildren } from "react";

export enum ActionsPosition {
  ABOVE,
  BELOW,
}

interface SectionCardProps {
  id?: string;
  title: string;
  actions?: JSX.Element;
  actionsPosition?: ActionsPosition;
  method?: "get" | "post";
}

export function SectionCard(props: PropsWithChildren<SectionCardProps>) {
  const actionsPosition = props.actionsPosition ?? ActionsPosition.ABOVE;

  return (
    <StyledCard id={props.id}>
      <Form method={props.method ?? "post"}>
        <SectionHeader>
          <SectionHeaderContent>
            <SectionTitle variant="subtitle1">{props.title}</SectionTitle>
          </SectionHeaderContent>
          {actionsPosition === ActionsPosition.ABOVE && props.actions}
        </SectionHeader>
        <CardContent sx={{ pt: 2 }}>
          <Stack spacing={2}>{props.children}</Stack>
        </CardContent>
        {actionsPosition === ActionsPosition.BELOW && (
          <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
            {props.actions}
          </CardActions>
        )}
      </Form>
    </StyledCard>
  );
}

const SectionHeader = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "nowrap",
  justifyContent: "space-between",
  alignItems: "center",
  minHeight: "3.25rem",
  padding: "0.5rem 1rem",
  width: "100%",
  borderBottom: `1px solid ${theme.palette.divider}`,
  gap: "0.75rem",
}));

const StyledCard = styled(Card)(() => ({
  position: "relative",
  overflow: "visible",
}));

const SectionHeaderContent = styled("div")(() => ({
  display: "flex",
  flex: "1 1 auto",
  minWidth: "0",
  flexWrap: "nowrap",
  justifyContent: "space-between",
  alignItems: "center",
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: "1rem",
  fontWeight: 600,
  letterSpacing: "-0.01em",
  color: theme.palette.text.primary,
}));
