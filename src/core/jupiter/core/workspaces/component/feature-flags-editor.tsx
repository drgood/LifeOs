import type {
  Hosting,
  UserFeatureFlagsControls,
  WorkspaceFeatureFlagsControls,
} from "@jupiter/webapi-client";
import {
  FeatureControl,
  UserFeature,
  WorkspaceFeature,
} from "@jupiter/webapi-client";
import { FormControl, FormControlLabel, Switch, Tooltip } from "@mui/material";
import { useSubmit } from "@remix-run/react";
import type { ChangeEvent } from "react";
import { useCallback } from "react";

import { hostingName } from "#/core/hosting";
import {
  featureControlImpliesReadonly,
  userFeatureName,
  userFeatureToDocsHelpSubject,
  workspaceFeatureName,
  workspaceFeatureToDocsHelpSubject,
} from "#/core/features";
import { DocsHelp } from "#/core/infra/component/docs-help";

interface UserFeatureFlagsEditorProps {
  name: string;
  inputsEnabled: boolean;
  featureFlagsControls: UserFeatureFlagsControls;
  defaultFeatureFlags: Record<string, boolean>;
  hosting: Hosting;
  /** Called when a switch flips; pass `useAutoSaveFeatureFlags()` to save immediately. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function UserFeatureFlagsEditor(props: UserFeatureFlagsEditorProps) {
  return (
    <>
      {Object.values(UserFeature).map((feature) => {
        const featureControl = props.featureFlagsControls.controls[feature];
        const featureFlag = props.defaultFeatureFlags[feature];

        let extraLabel = "";
        switch (featureControl) {
          case FeatureControl.ALWAYS_ON:
            extraLabel = "Cannot disable, because this feature is necessary";
            break;
          case FeatureControl.ALWAYS_OFF_HOSTING:
            extraLabel = `Cannot enable, due to the hosting mode being ${hostingName(
              props.hosting,
            )}`;
            break;
          case FeatureControl.ALWAYS_OFF_TECH:
            extraLabel = "Cannot enable, due to LifeOS technical issues";
            break;
          case FeatureControl.USER:
            break;
        }

        return (
          <FormControl key={feature} fullWidth>
            <FormControlLabel
              control={
                <Tooltip title={extraLabel}>
                  <span>
                    <Switch
                      name={props.name}
                      value={feature}
                      readOnly={
                        !props.inputsEnabled ||
                        featureControlImpliesReadonly(featureControl)
                      }
                      disabled={
                        !props.inputsEnabled ||
                        featureControlImpliesReadonly(featureControl)
                      }
                      defaultChecked={featureFlag}
                      onChange={props.onChange}
                    />
                    {featureControl === FeatureControl.ALWAYS_ON && (
                      <input type="hidden" name={props.name} value={feature} />
                    )}
                  </span>
                </Tooltip>
              }
              label={
                <Tooltip title={extraLabel}>
                  <span>
                    {userFeatureName(feature as UserFeature)}{" "}
                    <DocsHelp
                      size="small"
                      subject={userFeatureToDocsHelpSubject(
                        feature as UserFeature,
                      )}
                    />
                  </span>
                </Tooltip>
              }
            />
          </FormControl>
        );
      })}
    </>
  );
}

interface WorkspaceFeatureFlagsEditorProps {
  name: string;
  inputsEnabled: boolean;
  featureFlagsControls: WorkspaceFeatureFlagsControls;
  defaultFeatureFlags: Record<string, boolean>;
  hosting: Hosting;
  /** Called when a switch flips; pass `useAutoSaveFeatureFlags()` to save immediately. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function WorkspaceFeatureFlagsEditor(
  props: WorkspaceFeatureFlagsEditorProps,
) {
  return (
    <>
      {Object.values(WorkspaceFeature).map((feature) => {
        const featureControl = props.featureFlagsControls.controls[feature];
        const featureFlag = props.defaultFeatureFlags[feature];

        let extraLabel = "";
        switch (featureControl) {
          case FeatureControl.ALWAYS_ON:
            extraLabel = "Cannot disable, because this feature is necessary";
            break;
          case FeatureControl.ALWAYS_OFF_HOSTING:
            extraLabel = `Cannot enable, due to the hosting mode being ${hostingName(
              props.hosting,
            )}`;
            break;
          case FeatureControl.ALWAYS_OFF_TECH:
            extraLabel = "Cannot enable, due to LifeOS technical issues";
            break;
          case FeatureControl.USER:
            break;
        }

        return (
          <FormControl key={feature} fullWidth>
            <FormControlLabel
              control={
                <Tooltip title={extraLabel}>
                  <span>
                    <Switch
                      name={props.name}
                      value={feature}
                      readOnly={
                        !props.inputsEnabled ||
                        featureControlImpliesReadonly(featureControl)
                      }
                      disabled={
                        !props.inputsEnabled ||
                        featureControlImpliesReadonly(featureControl)
                      }
                      defaultChecked={featureFlag}
                      onChange={props.onChange}
                    />
                    {featureControl === FeatureControl.ALWAYS_ON && (
                      <input type="hidden" name={props.name} value={feature} />
                    )}
                  </span>
                </Tooltip>
              }
              label={
                <Tooltip title={extraLabel}>
                  <span>
                    {workspaceFeatureName(feature as WorkspaceFeature)}{" "}
                    <DocsHelp
                      size="small"
                      subject={workspaceFeatureToDocsHelpSubject(
                        feature as WorkspaceFeature,
                      )}
                    />
                  </span>
                </Tooltip>
              }
            />
          </FormControl>
        );
      })}
    </>
  );
}

/**
 * Saves feature flags as soon as a switch flips, instead of waiting for a
 * separate "Change Feature Flags" click (switches read as instant).
 * Submits the switch's whole form with the `change-feature-flags` intent.
 */
export function useAutoSaveFeatureFlags(): (
  event: ChangeEvent<HTMLInputElement>,
) => void {
  const submit = useSubmit();
  return useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const form = event.currentTarget.form;
      if (form === null) {
        return;
      }
      const formData = new FormData(form);
      formData.set("intent", "change-feature-flags");
      submit(formData, { method: "post" });
    },
    [submit],
  );
}
