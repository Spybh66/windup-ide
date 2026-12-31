/** The topics of the KitBot lessons' program, which logs with AdvantageKit. The rollers' may be outputs too, see `rollerValue`. */
export const DEFAULT_TOPICS = {
  pose: '/AdvantageKit/RealOutputs/Odometry/EstimatedPose',
  launcherVolts: '/AdvantageKit/Fuel/Launcher/Volts',
  launcherRotationsPerSecond: '/AdvantageKit/Fuel/Launcher/VelocityRotationsPerSecond',
  feederVolts: '/AdvantageKit/Fuel/Feeder/Volts'
}

/**
 * A roller's number, from what the program read (its inputs) or worked out (its outputs). A program on the team's
 * motor library logs the motor's own inputs in the library's units, and these numbers as outputs.
 */
export function rollerValue(value: (topic: string) => unknown, topic: string): number | undefined {
  const found = value(topic) ?? value(topic.replace(/^\/AdvantageKit\/(?!RealOutputs\/)/, '/AdvantageKit/RealOutputs/'))
  return typeof found === 'number' ? found : undefined
}
