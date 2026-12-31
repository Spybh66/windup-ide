package dev.project516.frcdevwasm.tools;

import java.io.File;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.net.URL;
import java.net.URLClassLoader;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Runs Palantir Java Format from the jars the browser downloaded, with the calls that Spotless makes. */
final class CodeStyle {
  private static final String[] JAVAC_PACKAGES = {"api", "code", "comp", "file", "main", "parser", "tree", "util"};
  private static final Pattern PARSE_ERROR = Pattern.compile("(\\d+):(\\d+): error: ([\\s\\S]*)");

  private static boolean opened;
  // The last formatter's classes, kept so that later files find them loaded
  private static String loadedJars;
  private static ClassLoader loader;

  private CodeStyle() {}

  /** A source that the formatter cannot parse. */
  static final class Unparsable extends Exception {
    final long line;
    final long column;

    Unparsable(long line, long column, String message) {
      super(message);
      this.line = line;
      this.column = column;
    }
  }

  /** `jars` are paths joined with ':'. */
  static Object formatter(String jars, String style, boolean javadoc) throws ReflectiveOperationException {
    openJavac();
    if (!jars.equals(loadedJars)) {
      String[] paths = jars.split(":");
      URL[] urls = new URL[paths.length];
      for (int i = 0; i < paths.length; i++) {
        try {
          urls[i] = new File(paths[i]).toURI().toURL();
        } catch (java.net.MalformedURLException e) {
          throw new IllegalArgumentException(paths[i], e);
        }
      }
      loader = new URLClassLoader(urls, CodeStyle.class.getClassLoader());
      loadedJars = jars;
    }
    Object builder = type("JavaFormatterOptions").getMethod("builder").invoke(null);
    Class<?> builderType = type("JavaFormatterOptions$Builder");
    builderType.getMethod("style", type("JavaFormatterOptions$Style")).invoke(builder, style(style));
    if (javadoc) builderType.getMethod("formatJavadoc", boolean.class).invoke(builder, true);
    Object options = builderType.getMethod("build").invoke(builder);
    return type("Formatter").getMethod("createFormatter", type("JavaFormatterOptions")).invoke(null, options);
  }

  static String format(Object formatter, String style, String source) throws ReflectiveOperationException, Unparsable {
    try {
      Object ordered = type("ImportOrderer").getMethod("reorderImports", String.class, type("JavaFormatterOptions$Style")).invoke(null, source, style(style));
      Object used = type("RemoveUnusedImports").getMethod("removeUnusedImports", String.class).invoke(null, ordered);
      return (String) formatter.getClass().getMethod("formatSource", String.class).invoke(formatter, used);
    } catch (InvocationTargetException e) {
      Throwable cause = e.getCause();
      if (!cause.getClass().getSimpleName().equals("FormatterException")) throw e;
      Matcher m = PARSE_ERROR.matcher(String.valueOf(cause.getMessage()));
      if (m.matches()) throw new Unparsable(Long.parseLong(m.group(1)), Long.parseLong(m.group(2)), m.group(3));
      throw new Unparsable(0, 0, String.valueOf(cause.getMessage()));
    }
  }

  private static Class<?> type(String name) throws ClassNotFoundException {
    return Class.forName("com.palantir.javaformat.java." + name, true, loader);
  }

  private static Object style(String name) throws ReflectiveOperationException {
    return type("JavaFormatterOptions$Style").getMethod("valueOf", String.class).invoke(null, name);
  }

  /**
   * Opens javac's own packages, which Palantir Java Format and Error Prone use. On the desktop that takes --add-opens
   * flags, and Spotless opens them this way too. java-web's JVM takes no such flags.
   */
  static synchronized void openJavac() throws ReflectiveOperationException {
    if (opened) return;
    Field field = sun.misc.Unsafe.class.getDeclaredField("theUnsafe");
    field.setAccessible(true);
    sun.misc.Unsafe unsafe = (sun.misc.Unsafe) field.get(null);
    Method open = Module.class.getDeclaredMethod("implAddOpensToAllUnnamed", String.class);
    // AccessibleObject.override is the first field of its class, as it is of this one
    unsafe.putBoolean(open, unsafe.objectFieldOffset(Layout.class.getDeclaredField("override")), true);
    Module javac = Class.forName("com.sun.tools.javac.api.JavacTool").getModule();
    for (String name : JAVAC_PACKAGES) open.invoke(javac, "com.sun.tools.javac." + name);
    opened = true;
  }

  @SuppressWarnings("unused")
  private static final class Layout {
    boolean override;
    Object accessCheckCache;
  }
}
